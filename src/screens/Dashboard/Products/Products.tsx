import React from 'react';
import {
  apiGetInputProducts,
  apiGetInputProductSubSubCategories,
  apiGetProductDepotInfo,
  apiGetDepots,
} from 'constants/Api';
import {connect} from 'react-redux';
import {
  IDepot,
  IFarmInputProduct,
  IFarmInputProductDepotInfo,
  ISupplierUserProfile,
} from 'constants/interfaces';
import AddIcon from '@material-ui/icons/Add';
import {Box, Button, Snackbar, TextField, Typography} from '@material-ui/core';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogContentText from '@material-ui/core/DialogContentText';
import DialogTitle from '@material-ui/core/DialogTitle';
import {NavigationService} from 'services/index';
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
} from 'screens/Dashboard/Products/ProductTableSetup';
import {ESidePanelView} from 'constants/index';
import {Autocomplete, Skeleton} from '@material-ui/lab';
import {ProductSidePanelData} from 'screens/Dashboard/utils/SidePanel/SidePanel';
import {
  raTOGGLESIDEPANEL,
  reduxSetDepots,
  reduxSetProductDepotInfos,
  reduxSetProducts,
  reduxSetSubSubCategories,
} from 'appredux/actions';
import {ProductState} from 'appredux/reducers/reducer-products';
import moment from 'moment';
import {SubSubCategoryState} from 'appredux/reducers/reducer-sub-sub-categories';
import {DepotState} from 'appredux/reducers/reducer-depots';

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
class Products extends React.Component<ProductsProps> {
  state: {
    isLoading: boolean;
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
    productToRemove?: IFarmInputProduct;
    selectedDepotIds: string[];
  } = {
    isLoading: true,
    isRefreshing: false,
    showRefreshedSnackbar: false,
    productToRemove: undefined,
    selectedDepotIds: [],
  };

  componentDidMount() {
    const {user, productState, subSubCategoriesState, depotState} = this.props;
    const {lastUpdate: productsLastUpdate, products} = productState;
    const {
      lastUpdate: categoriesLastUpdate,
      subSubCategories,
    } = subSubCategoriesState;
    const {lastUpdate: depotsLastUpdate, depots} = depotState;

    const productsAreExpired = moment(productsLastUpdate).isBefore(
      moment().subtract(24, 'hours'),
    );
    const noProducts = !products?.length;
    const fetchProductsFromReduxElseApi = () =>
      productsAreExpired || noProducts
        ? apiGetInputProducts(user).then((products) => {
            reduxSetProducts(products);
            return products;
          })
        : Promise.resolve(products);

    const categoriesAreExpired = moment(categoriesLastUpdate).isBefore(
      moment().subtract(24, 'hours'),
    );
    const noCategories = !products?.length;
    const fetchSubSubCategoriesFromReduxElseApi = () =>
      categoriesAreExpired || noCategories
        ? apiGetInputProductSubSubCategories().then((categories) => {
            reduxSetSubSubCategories(categories);
            return categories;
          })
        : Promise.resolve(subSubCategories);

    const depotsAreExpired = moment(depotsLastUpdate).isBefore(
      moment().subtract(24, 'hours'),
    );
    const noDepots = !depots?.length;
    const fetchDepotsFromReduxElseApi = () =>
      depotsAreExpired || noDepots
        ? apiGetDepots(user).then((depots) => {
            reduxSetDepots(depots);
            return depots;
          })
        : Promise.resolve(depots);

    this.setState({isLoading: true}, () => {
      fetchProductsFromReduxElseApi()
        .then(() => fetchSubSubCategoriesFromReduxElseApi())
        .then(() => fetchDepotsFromReduxElseApi())
        .catch((err) => {
          alert('Error loading products. Please try again later');
          console.error(err);
        })
        .finally(() => this.setState({isLoading: false}));
    });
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
    raTOGGLESIDEPANEL(true, type, false);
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
    raTOGGLESIDEPANEL(true, type, false);
  }

  removeProduct(product: IFarmInputProduct) {
    this.setState({productToRemove: product});
  }

  confirmRemoveProduct(product: IFarmInputProduct) {
    new Promise((resolve) => setTimeout(resolve, 1000))
      .then(() => console.log('mock removed product', product))
      .then(() => {
        NavigationService.navigate('/');
        setTimeout(() => NavigationService.navigate('products'), 50);
      })
      .catch((err) => {
        alert(
          'Unable to remove product at the moment. Please try again later.',
        );
        console.error(err);
      })
      .finally(() => this.setState({productToRemove: undefined}));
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
      productToRemove,
      selectedDepotIds,
    } = this.state;

    const mapRowToProduct = (row: Row) =>
      // @ts-ignore
      products.find((product) => product.id == row.id);

    const headers: HeaderConfig[] = selectedDepotIds?.length
      ? depotProductTableHeaders({showDepotName: selectedDepotIds.length > 1})
      : defaultProductTableHeaders;

    return (
      <div className="table-screen products-container">
        <Typography variant="h5" className="page-title">
          Products
        </Typography>
        <Box className="actions-row">
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => this.addProduct()}
            size="small"
            color={'primary'}
          >
            Add Product
          </Button>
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
        </Box>
        <div className="products-section">
          <KhulaSupplierTable
            headers={headers}
            rows={productTableRows(
              this.getFilteredProducts(products || [], productDepotInfo),
              subSubCategories,
              (product) => this.editProduct(product),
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
              Last Updated: {moment(lastUpdate).format('DD MMM YYYY hh:mm a')}
            </Typography>
          </Box>
          <Snackbar
            anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            open={showRefreshedSnackbar}
            onClose={() => this.setState({showRefreshedSnackbar: false})}
            autoHideDuration={3000}
            message="Products refreshed"
          />
          <RemoveProductDialog
            open={!!productToRemove}
            product={productToRemove}
            onConfirm={() => this.confirmRemoveProduct(productToRemove!)}
            onCancel={() => this.setState({productToRemove: undefined})}
          />
        </div>
      </div>
    );
  }
}

function RemoveProductDialog(props: {
  open: boolean;
  product?: IFarmInputProduct;
  onConfirm: () => any;
  onCancel: () => any;
}) {
  return (
    <Dialog open={props.open} onClose={props.onCancel}>
      <DialogTitle>Confirm Remove Product</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Are you sure you want to remove {props.product?.name}? You will not be
          able to undo.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={props.onCancel}>Cancel</Button>
        <Button onClick={props.onConfirm} className="warning-button" autoFocus>
          Remove
        </Button>
      </DialogActions>
    </Dialog>
  );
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

export default connect(mapStateToProps)(Products);
