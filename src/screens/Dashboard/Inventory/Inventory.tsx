import React from 'react';
import {
  apiGetDepots,
  apiGetInputProducts,
  apiGetInputProductSubSubCategories,
  apiGetProductDepotInfo,
} from 'constants/Api';
import {connect} from 'react-redux';
import {
  IDepot,
  IFarmInputProduct,
  IFarmInputProductDepotInfo,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {Box, Snackbar, TextField, Typography} from '@material-ui/core';
import {
  HeaderConfig,
  KhulaSupplierTable,
  Row,
} from 'components/Table/KhulaSupplierTable';
import {
  defaultProductTableHeaders,
  depotProductTableHeaders,
  getDefaultFilters,
  productTableFilters,
  productTableRows,
} from 'screens/Dashboard/Inventory/InventoryTableSetup';
import {ESidePanelView, SupplierUserPermissions} from 'constants/index';
import {Autocomplete, Skeleton} from '@material-ui/lab';
import {ProductSidePanelData} from 'screens/Dashboard/utils/SidePanel/SidePanel';
import {
  reduxToggleSidePanel,
  reduxSetDepots,
  reduxSetProductDepotInfos,
  reduxSetProducts,
  reduxSetSubSubCategories,
} from 'appredux/actions';
import {ProductState} from 'appredux/reducers/reducer-products';
import moment from 'moment';
import {SubSubCategoryState} from 'appredux/reducers/reducer-sub-sub-categories';
import {DepotState} from 'appredux/reducers/reducer-depots';
import {PermissionsService} from 'services/PermissionsService';

type ProductsProps = {
  user: ISupplierUserProfile;
  productState: ProductState;
  productDepotInfo: IFarmInputProductDepotInfo[];
  subSubCategoriesState: SubSubCategoryState;
  depotState: DepotState;
};

/**
 * Component used to display products
 */
class Inventory extends React.Component<ProductsProps> {
  state: {
    isLoading: boolean;
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
    productToRemove?: IFarmInputProduct;
    promotionProductToRemove?: IFarmInputProduct;
    isLoadingPromotionCancel: boolean;
    selectedDepotIds: string[];
  } = {
    isLoading: true,
    isRefreshing: false,
    showRefreshedSnackbar: false,
    productToRemove: undefined,
    promotionProductToRemove: undefined,
    isLoadingPromotionCancel: false,
    selectedDepotIds: [],
  };

  componentDidMount() {
    const {productState} = this.props;
    const noProducts = !productState.products?.length;
    this.setState({isLoading: noProducts}, () => {
      this.loadProducts()
        .then(() => this.loadSubSubCategories())
        .then(() => this.loadDepots())
        .catch((err) => {
          alert('Error loading products. Please try again later');
          console.error(err);
        })
        .finally(() => this.setState({isLoading: false}));
    });
  }

  loadProducts(): Promise<void> {
    const {user, productState} = this.props;
    const {lastUpdate, products} = productState;

    const productsAreExpired = moment(lastUpdate).isBefore(
      moment().subtract(24, 'hours'),
    );
    const noProducts = !products?.length;

    if (productsAreExpired || noProducts)
      return apiGetInputProducts(user)
        .then((products) => reduxSetProducts(products))
        .then(() => {});

    return Promise.resolve();
  }

  loadSubSubCategories(): Promise<void> {
    const {subSubCategoriesState} = this.props;
    const {lastUpdate, subSubCategories} = subSubCategoriesState;

    const categoriesAreExpired = moment(lastUpdate).isBefore(
      moment().subtract(24, 'hours'),
    );
    const noCategories = !subSubCategories?.length;

    if (categoriesAreExpired || noCategories)
      return apiGetInputProductSubSubCategories()
        .then((categories) => reduxSetSubSubCategories(categories))
        .then(() => {});

    return Promise.resolve();
  }

  loadDepots(): Promise<void> {
    const {user, depotState} = this.props;
    const {lastUpdate, depots} = depotState;

    const depotsAreExpired = moment(lastUpdate).isBefore(
      moment().subtract(24, 'hours'),
    );
    const noDepots = !depots?.length;

    if (depotsAreExpired || noDepots)
      return apiGetDepots(user)
        .then((depots) => reduxSetDepots(depots))
        .then(() => {});

    return Promise.resolve();
  }

  refreshInputProducts() {
    const {user} = this.props;

    this.setState({isRefreshing: true}, () => {
      apiGetInputProducts(this.props.user)
        .then((products: IFarmInputProduct[]) => {
          reduxSetProducts(products);
          this.setState({
            isRefreshing: false,
            showRefreshedSnackbar: true,
          });
        })
        .then(() => apiGetInputProductSubSubCategories())
        .then((subSubCategories) => reduxSetSubSubCategories(subSubCategories))
        .then(() => apiGetDepots(user))
        .then((depots) => reduxSetDepots(depots))
        .then(() => this.fetchDepotInfo(this.state.selectedDepotIds))
        .catch((err) => {
          alert('Error refreshing products. Please try again later');
          console.error(err);
        })
        .finally(() => this.setState({isRefreshing: false}));
    });
  }

  addProduct() {
    const type = {
      panelType: ESidePanelView.ADD_PRODUCT,
      data: {},
    };
    reduxToggleSidePanel(true, type, false);
  }

  editProduct(product: IFarmInputProduct) {
    const productSidePanelData: ProductSidePanelData = {
      product,
      depotIds: this.state.selectedDepotIds,
    };
    const type = {
      panelType: ESidePanelView.EDIT_PRODUCT,
      data: productSidePanelData,
    };
    reduxToggleSidePanel(true, type, false);
  }

  handleSelectedDepotsChange(selectedDepots: IDepot[]) {
    const selectedDepotIds = selectedDepots.map((depot) => depot.id.toString());
    this.setState({selectedDepotIds});
    this.fetchDepotInfo(selectedDepotIds);
  }

  fetchDepotInfo(depotIds: string[]) {
    if (!depotIds?.length) {
      reduxSetProductDepotInfos([]);
      return;
    }
    this.setState({isRefreshing: true});
    apiGetProductDepotInfo({depotIds})
      .then((productDepotInfo) => reduxSetProductDepotInfos(productDepotInfo))
      .catch((err) => {
        alert('Error fetching depot information. Please try again later');
        console.error(err);
        reduxSetProductDepotInfos([]);
      })
      .finally(() => this.setState({isRefreshing: false}));
  }

  getFilteredProducts(
    products: IFarmInputProduct[],
    productDepotInfo: IFarmInputProductDepotInfo[],
  ) {
    if (!productDepotInfo.length) return products;

    const productDepotInfoMap: {
      [productId: string]: IFarmInputProductDepotInfo;
    } = {};
    productDepotInfo.forEach(
      (depotInfo) => (productDepotInfoMap[depotInfo.productId] = depotInfo),
    );

    const productMap: {
      [productId: string]: IFarmInputProduct;
    } = {};
    products.forEach(
      (product) => (productMap[product.id.toString()] = product),
    );

    const productsWithDepotInfo: IFarmInputProduct[] = productDepotInfo
      .filter((depotInfo) => productMap[depotInfo.productId])
      .map((depotInfo) => ({
        ...productMap[depotInfo.productId],
        depotInfo,
      }));

    const productsWithoutDepotInfo = products.filter(
      (product) => !productDepotInfoMap[product.id],
    );

    return [...productsWithDepotInfo, ...productsWithoutDepotInfo];
  }

  render() {
    const {
      productState,
      productDepotInfo,
      subSubCategoriesState,
      depotState,
    } = this.props;
    const {products, lastUpdate} = productState;
    const {subSubCategories} = subSubCategoriesState;
    const {depots} = depotState;
    const {
      isLoading,
      isRefreshing,
      showRefreshedSnackbar,
      selectedDepotIds,
    } = this.state;

    const mapRowToProduct = (row: Row) =>
      // @ts-ignore
      products.find((product) => product.id == row.id);

    const permissions = new PermissionsService(this.props.user);
    const canWriteProducts = permissions.hasPermission(
      SupplierUserPermissions.PRODUCT_WRITE,
    );
    const canPromote = permissions.hasPermission(
      SupplierUserPermissions.PRODUCT_PROMOTE,
    );
    const canReadDepotProducts = permissions.hasPermission(
      SupplierUserPermissions.DEPOT_PRODUCT_READ,
    );

    const headers: HeaderConfig[] = selectedDepotIds?.length
      ? depotProductTableHeaders({showDepotName: selectedDepotIds.length > 1})
      : defaultProductTableHeaders({canPromote});

    return (
      <div className="table-screen products-container">
        <Typography variant="h5" className="page-title">
          Inventory
        </Typography>
        <Box className="actions-row">
          {canReadDepotProducts && (
            <>
              {isLoading && (
                <Skeleton
                  width={240}
                  height={40}
                  variant={'rect'}
                  style={{borderRadius: 8, marginLeft: '0.5rem'}}
                />
              )}
              {!isLoading && (
                <Autocomplete
                  className="depot-select"
                  multiple
                  options={depots}
                  getOptionLabel={(depot: IDepot) => depot.name}
                  filterSelectedOptions
                  size="small"
                  renderInput={(params) => (
                    <TextField
                      size="medium"
                      {...params}
                      variant="outlined"
                      label="Depots"
                    />
                  )}
                  onChange={(event, selectedDepots: IDepot[]) => {
                    this.handleSelectedDepotsChange(selectedDepots);
                  }}
                />
              )}
            </>
          )}
        </Box>
        <div className="products-section">
          <KhulaSupplierTable
            headers={headers}
            rows={productTableRows(
              this.getFilteredProducts(products || [], productDepotInfo),
              subSubCategories,
              (product) => this.editProduct(product),
              (product) => null,
              (product) => null,
              canWriteProducts,
            )}
            defaultActiveFilters={getDefaultFilters({
              showProductViewFilter: !!selectedDepotIds?.length,
            })}
            defaultSortField={'name'}
            filtersGroups={productTableFilters({
              showProductViewFilter: !!selectedDepotIds?.length,
            })}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => this.refreshInputProducts()}
            onRowSelect={(row: any) => {
              const product = mapRowToProduct(row);
              if (!product) return;
              this.editProduct(product);
            }}
          />
          <Box mt={1}>
            <Typography variant={'caption'}>
              Last updated: {moment(lastUpdate).fromNow()}
            </Typography>
          </Box>
          <Snackbar
            anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            open={showRefreshedSnackbar}
            onClose={() => this.setState({showRefreshedSnackbar: false})}
            autoHideDuration={3000}
            message="Inventory refreshed"
          />
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
    productState: state.products,
    productDepotInfo: state.productDepotInfos,
    subSubCategoriesState: state.subSubCategories,
    depotState: state.depots,
  };
};

export default connect(mapStateToProps)(Inventory);
