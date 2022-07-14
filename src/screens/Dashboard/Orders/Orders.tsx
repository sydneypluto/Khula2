import React, {useEffect, useState} from 'react';
import {
  IFarmInputInvoice,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {apiGetDepotOrders} from 'constants/Api';
import {Box, Snackbar, Typography} from '@material-ui/core';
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
import {InvoiceState} from 'appredux/reducers/reducer-invoices';
import moment from 'moment';
import {reduxSetInvoices} from 'appredux/actions';

type OrdersProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
  invoiceState: InvoiceState;
};

class Orders extends React.Component<OrdersProps> {
  state: {
    isLoading: boolean;
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
  } = {
    isLoading: true,
    isRefreshing: false,
    showRefreshedSnackbar: false,
  };

  componentDidMount() {
    const {invoiceState} = this.props;
    const noInvoices = !invoiceState.invoices?.length;
    this.setState({isLoading: noInvoices}, () => {
      this.loadOrders()
        .catch((err) => {
          alert('Failed to load orders. Please try again later');
          console.error(err);
        })
        .finally(() => this.setState({isLoading: false}));
    });
  }

  loadOrders(): Promise<void> {
    const {invoiceState} = this.props;
    const {lastUpdate, invoices} = invoiceState;

    const invoicesAreExpired = moment(lastUpdate).isBefore(
      moment().subtract(30, 'minutes'),
    );
    const noInvoices = !invoices?.length;

    if (invoicesAreExpired || noInvoices)
      return apiGetDepotOrders(10)
        .then((invoices: IFarmInputInvoice[]) => {
          reduxSetInvoices(invoices);
          this.refreshOrders();
        })
        .then(() => {});

    return Promise.resolve();
  }

  refreshOrders() {
    this.setState({isRefreshing: true}, () => {
      apiGetDepotOrders()
        .then((invoices: IFarmInputInvoice[]) => {
          reduxSetInvoices(invoices);
          this.setState({showRefreshedSnackbar: true});
        })
        .catch((err) => {
          alert('Failed to load orders. Please try again later');
          console.error(err);
        })
        .finally(() => this.setState({isRefreshing: false}));
    });
  }

  render() {
    const {invoiceState} = this.props;
    const {lastUpdate, invoices} = invoiceState;
    const {isLoading, isRefreshing, showRefreshedSnackbar} = this.state;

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
                <Box mt={1}>
                  <Typography variant={'caption'}>
                    Last updated:{' '}
                    {moment(lastUpdate).format('DD MMM YYYY hh:mm a')}
                  </Typography>
                </Box>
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
    invoiceState: state.invoices,
  };
};
export default connect(mapStateToProps)(Orders);
