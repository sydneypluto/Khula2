import React from 'react';
import {
  IFarmInputInvoice,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {apiGETDEPOTORDERS} from 'constants/Api';
import {Snackbar, Typography} from '@material-ui/core';
import {connect} from 'react-redux';
import {Route} from 'react-router-dom';
import NavigationService from 'constants/NavigationService';
import {CustomersTable} from 'screens/Dashboard/Customers/CustomersTable';

type CustomersProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

class Customers extends React.Component<CustomersProps> {
  state: {
    isLoading: boolean;
    invoices: IFarmInputInvoice[];
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
  } = {
    isLoading: true,
    invoices: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGETDEPOTORDERS(10)
        .then((invoices: IFarmInputInvoice[]) => {
          this.setState({invoices, isLoading: false});
          this.refreshOrders();
        })
        .catch((err) => {
          alert('Error loading depot orders');
          console.error(err);
          this.setState({invoices: [], isLoading: false});
        });
    });
  }

  refreshOrders() {
    this.setState({isRefreshing: true}, () => {
      apiGETDEPOTORDERS()
        .then((invoices: IFarmInputInvoice[]) => {
          this.setState({
            invoices,
            isRefreshing: false,
            showRefreshedSnackbar: true,
          });
        })
        .catch((err) => {
          alert('Error refreshing depot orders');
          console.error(err);
          this.setState({invoices: [], isRefreshing: false});
        });
    });
  }

  openOrderDetail(invoice: IFarmInputInvoice) {
    const type = {
      panelType: ESidePanelView.ORDER_DETAIL,
      data: invoice,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  render() {
    const {
      isLoading,
      invoices,
      isRefreshing,
      showRefreshedSnackbar,
    } = this.state;

    return (
      <>
        <div className="customers-container page-container roboto">
          <Typography variant="h5" className="page-title">
            Customers
          </Typography>
          {!isLoading && invoices.length === 0 ? (
            <div className="customers-section">No orders</div>
          ) : (
            <Route
              render={({history}) => (
                <div className="customers-section">
                  <CustomersTable
                    isLoading={isLoading}
                    invoices={invoices}
                    onInvoiceSelect={(invoice) =>
                      NavigationService.navigate(`/orders/${invoice.id}`)
                    }
                    onInvoiceChat={(invoice) =>
                      NavigationService.navigate(`/orders/${invoice.id}`)
                    }
                    onRefresh={() => this.refreshOrders()}
                    isRefreshing={isRefreshing}
                  />
                  <Snackbar
                    anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
                    open={showRefreshedSnackbar}
                    onClose={() =>
                      this.setState({showRefreshedSnackbar: false})
                    }
                    autoHideDuration={3000}
                    message="Customers refreshed"
                  />
                </div>
              )}
            />
          )}
        </div>
      </>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Customers);
