import React from 'react';
import {
  apiGetAllActiveDepots,
  apiGetInputProducts,
  apiGetSupplierActiveDepots,
  apiGetInputProductSubSubCategories,
} from 'constants/Api';
import {connect} from 'react-redux';
import {
  IDepot,
  IFarmInputProduct,
  IFarmInputProductSubSubCategory,
  ISupplierUserProfile,
} from 'constants/interfaces';
import AddIcon from '@material-ui/icons/Add';
import {Box, Button, Snackbar, Typography} from '@material-ui/core';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogContentText from '@material-ui/core/DialogContentText';
import DialogTitle from '@material-ui/core/DialogTitle';
import {NavigationService} from 'services/index';
import {
  Filter,
  KhulaSupplierTable,
  Row,
} from 'components/Table/KhulaSupplierTable';
import {
  productTableFilters,
  productTableHeaders,
  productTableRows,
} from 'screens/Dashboard/Products/ProductTableSetup';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';

type ProductsProps = {
  user: ISupplierUserProfile;
};

/**
 * Component used to display products
 */
class Products extends React.Component<ProductsProps> {
  state: {
    isLoading: boolean;
    products: IFarmInputProduct[];
    depots: IDepot[];
    subSubCategories: IFarmInputProductSubSubCategory[];
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
    productToRemove?: IFarmInputProduct;
    selectedDepotIds: string[];
  } = {
    isLoading: true,
    products: [],
    subSubCategories: [],
    depots: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
    productToRemove: undefined,
    selectedDepotIds: [],
  };

  componentDidMount() {
    const user = this.props.user;
    const depotFetchApi = user.isKhulaAdmin
      ? () => apiGetAllActiveDepots()
      : () => apiGetSupplierActiveDepots(user.mainSupplier!.id);

    this.setState({isLoading: true}, () => {
      apiGetInputProducts(this.props.user)
        .then((products: IFarmInputProduct[]) => this.setState({products}))
        .then(() => apiGetInputProductSubSubCategories())
        .then((subSubCategories) => this.setState({subSubCategories}))
        .then(() => depotFetchApi())
        .then((depots) => this.setState({depots}))
        .catch((err) => {
          alert('Error loading products. Please try again later');
          console.error(err);
          this.setState({products: [], subSubCategories: [], depots: []});
        })
        .finally(() => this.setState({isLoading: false}));
    });
  }

  refreshInputProducts() {
    this.setState({isRefreshing: true}, () => {
      apiGetInputProducts(this.props.user)
        .then((products: IFarmInputProduct[]) => {
          this.setState({
            products,
            isRefreshing: false,
            showRefreshedSnackbar: true,
          });
        })
        .catch((err) => {
          alert('Error refreshing products. Please try again later');
          console.error(err);
          this.setState({products: [], isRefreshing: false});
        });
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
    // todo handle selected depot change
    const mockConnectedDepot = this.state.depots.find(
      // @ts-ignore
      (depot) => depot.id == this.state.selectedDepotIds[0],
    );
    // @ts-ignore
    const mockProduct: IFarmInputProduct = {
      ...product,
      ...(mockConnectedDepot && {depotInfo: {depot: mockConnectedDepot}}),
    };
    const type = {
      panelType: ESidePanelView.EDIT_PRODUCT,
      data: mockProduct,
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

  handleActiveFiltersChange(activeFilters: Filter[]) {
    // todo api handle selected depots change
    const selectedDepotIds = activeFilters
      .filter((filter) => filter.field === 'depotId')
      .map((filter) => filter.value);
    this.setState({selectedDepotIds});
  }

  render() {
    const {
      products,
      depots,
      subSubCategories,
      isLoading,
      isRefreshing,
      showRefreshedSnackbar,
      productToRemove,
      selectedDepotIds,
    } = this.state;

    const mapRowToProduct = (row: Row) =>
      // @ts-ignore
      products.find((product) => product.id == row.id);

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
        </Box>
        <div className="products-section">
          <KhulaSupplierTable
            headers={productTableHeaders({
              showDepotName: selectedDepotIds?.length > 1,
              showDepotInfo: !!selectedDepotIds?.length,
            })}
            rows={productTableRows(products, subSubCategories, (product) =>
              this.editProduct(product),
            )}
            defaultSortField={'name'}
            filtersGroups={productTableFilters(depots)}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => this.refreshInputProducts()}
            onRowSelect={(row: any) => {
              const product = mapRowToProduct(row);
              if (!product) return;
              this.editProduct(product);
            }}
            onActiveFilterChange={(activeFilters) =>
              this.handleActiveFiltersChange(activeFilters)
            }
          />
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
  };
};

export default connect(mapStateToProps)(Products);
