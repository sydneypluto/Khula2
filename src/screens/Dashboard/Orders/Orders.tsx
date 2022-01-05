import React from 'react';
import {
  IFarmInputInvoice,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {apiGETDEPOTORDERS} from 'constants/Api';
import {Snackbar, Typography} from '@material-ui/core';
import {connect} from 'react-redux';
import {Route} from 'react-router-dom';
import NavigationService from 'services/NavigationService';
import {KhulaSupplierTable, Row} from 'components/Table/KhulaSupplierTable';
import {
  orderTableFilters,
  orderTableHeaders,
  orderTableRows,
} from 'screens/Dashboard/Orders/OrderTableSetup';

type OrdersProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

class Orders extends React.Component<OrdersProps> {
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

  render() {
    const {
      isLoading,
      invoices,
      isRefreshing,
      showRefreshedSnackbar,
    } = this.state;

    const mapRowToInvoice = (row: Row) =>
      // @ts-ignore
      invoices.find((invoice) => invoice.id == row.id);

    const isAdmin = this.props.user.canViewOrdersAcrossAllDepots;

    return (
      <>
        <div className="orders-container page-container roboto">
          <Typography variant="h5" className="page-title">
            Orders
          </Typography>
          <Route
            render={({history}) => (
              <div className="orders-section">
                <KhulaSupplierTable
                  headers={orderTableHeaders(isAdmin)}
                  rows={orderTableRows(invoices, (invoice) => {
                    NavigationService.navigate(`/orders/${invoice.id}`);
                  })}
                  filters={orderTableFilters}
                  isLoading={isLoading}
                  isRefreshing={isRefreshing}
                  onRefresh={() => this.refreshOrders()}
                  onRowSelect={(row) => {
                    const invoice = mapRowToInvoice(row);
                    if (!invoice) return;
                    NavigationService.navigate(`/orders/${invoice.id}`);
                  }}
                />
                <Snackbar
                  anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
                  open={showRefreshedSnackbar}
                  onClose={() => this.setState({showRefreshedSnackbar: false})}
                  autoHideDuration={3000}
                  message="Orders refreshed"
                />
              </div>
            )}
          />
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
export default connect(mapStateToProps)(Orders);
