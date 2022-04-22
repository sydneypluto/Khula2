import React, {useEffect, useState} from 'react';
import {
  IFarmInputInvoice,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {apiGETDEPOTORDERS} from 'constants/Api';
import {Snackbar, Typography} from '@material-ui/core';
import {connect} from 'react-redux';
import {Route, useLocation} from 'react-router-dom';
import NavigationService from 'services/NavigationService';
import {
  ActiveFilterState,
  KhulaSupplierTable,
  Row,
} from 'components/Table/KhulaSupplierTable';
import {
  getDefaultPaidFilter,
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

    const isAdmin = this.props.user.isAdmin;
    const canManageOrderPayments = this.props.user.permissions
      .manageOrderPayments;

    return (
      <>
        <div className="table-screen orders-container">
          <Typography variant="h5" className="page-title">
            Orders
          </Typography>
          <Route
            render={({history}) => (
              <div className="orders-section">
                <OrdersTable
                  isAdmin={isAdmin}
                  canManageOrderPayments={canManageOrderPayments}
                  invoices={invoices}
                  isLoading={isLoading}
                  isRefreshing={isRefreshing}
                  onRefresh={() => this.refreshOrders()}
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

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

function OrdersTable(props: {
  isAdmin: boolean;
  canManageOrderPayments: boolean;
  invoices: IFarmInputInvoice[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: VoidFunction;
}) {
  const {
    invoices,
    isAdmin,
    canManageOrderPayments,
    isLoading,
    isRefreshing,
    onRefresh,
  } = props;

  const query = useQuery();
  const [defaultActiveFilters, setDefaultActiveFilters] = useState<
    ActiveFilterState[]
  >([]);

  useEffect(() => {
    const activeFilters = [];
    const paidString = query.get('paid');

    if (paidString) {
      activeFilters.push(getDefaultPaidFilter(paidString === '1'));
    }

    setDefaultActiveFilters(activeFilters);
  }, [query?.get('paid')]);

  const mapRowToInvoice = (row: Row) =>
    // @ts-ignore
    invoices.find((invoice) => invoice.id == row.id);

  return (
    <KhulaSupplierTable
      headers={orderTableHeaders(isAdmin)}
      rows={orderTableRows(canManageOrderPayments, invoices, (invoice) => {
        NavigationService.navigate(`/orders/${invoice.id}`);
      })}
      filtersGroups={orderTableFilters}
      defaultActiveFilters={defaultActiveFilters}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      onRefresh={onRefresh}
      onRowSelect={(row) => {
        const invoice = mapRowToInvoice(row);
        if (!invoice) return;
        NavigationService.navigate(`/orders/${invoice.id}`);
      }}
    />
  );
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Orders);
