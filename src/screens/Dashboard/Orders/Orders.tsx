import React from 'react';
import {
  IFarmInputInvoice,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {apiGETDEPOTORDERS, apiUPDATEINPUTORDERSTATUS} from 'constants/Api';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Select,
  Snackbar,
  Tooltip,
  Typography,
} from '@material-ui/core';
import {connect} from 'react-redux';
import {Route} from 'react-router-dom';
import NavigationService from 'services/NavigationService';
import {
  Filter,
  HeaderConfig,
  KhulaSupplierTable,
  Row,
} from 'components/Table/KhulaSupplierTable';
import moment from 'moment';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import {_NumberWithSpaces} from 'constants/index';

type OrdersProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

type OrderTableHeaders = (showDepotColumn: boolean) => HeaderConfig[];
const orderTableHeaders: OrderTableHeaders = (isAdmin) => [
  {
    field: 'invoiceNumber',
    title: 'Order',
    sortField: 'id',
    isSortable: true,
    isSearchable: false,
    isRightAligned: true,
  },
  {
    field: 'formattedDate',
    title: 'Date',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  ...(isAdmin
    ? [
        {
          field: 'depotName',
          title: 'Depot',
          isSortable: true,
          isSearchable: true,
          isRightAligned: false,
        },
      ]
    : []),
  {
    field: 'farmerFullName',
    title: 'Farmer',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'paymentStatus',
    title: 'Payment Status',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'deliveryType',
    title: 'Delivery Type',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'orderStatusSelect',
    title: 'Order Status',
    isSortable: true,
    sortField: 'currOrderStatusDescription',
    isSearchable: true,
    searchField: 'currOrderStatusDescription',
    isRightAligned: false,
  },
  {
    field: 'formattedTotal',
    title: 'Total (R)',
    sortField: 'total',
    isSortable: true,
    isSearchable: false,
    isRightAligned: true,
    noWrap: true,
  },
  {
    field: 'actions',
    title: '',
    isSortable: false,
    isSearchable: false,
    isRightAligned: true,
  },
];

const orderTableRows = (
  orders: IFarmInputInvoice[],
  onSelect: (order: IFarmInputInvoice) => any,
) =>
  orders.map((invoice) => ({
    ...invoice,
    depotName: invoice.depot?.name || '',
    farmerFullName: invoice.farmer.name + ' ' + invoice.farmer.surname,
    numInputs: invoice.orders.length || 0,
    formattedDate: moment(new Date(parseInt(invoice.insertedDate))).format(
      'YYYY-MM-DD',
    ),
    formattedTotal: 'R ' + _NumberWithSpaces(invoice.total),
    currOrderStatusDescription: invoice.currOrderStatus.description,
    paymentStatus: invoice.isPaid ? 'Paid' : 'Unpaid',
    orderStatusSelect: <OrderStatusSelect invoice={invoice} />,
    actions: <OrderRowIcons onSelect={() => onSelect(invoice)} />,
  }));

const orderTableFilters: Filter[] = [
  {
    field: 'deliveryType',
    value: 'Collection',
    title: 'Collection',
  },
  {
    field: 'deliveryType',
    value: 'Delivery',
    title: 'Delivery',
  },
  {
    field: 'paymentStatus',
    value: 'Paid',
    title: 'Paid',
  },
  {
    field: 'paymentStatus',
    value: 'Unpaid',
    title: 'Unpaid',
  },
];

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

function OrderRowIcons(props: {onSelect: () => any}) {
  return (
    <Box display="flex" flexDirection="row">
      <Tooltip title="View order" aria-label="View order">
        <IconButton
          aria-label="view depot"
          size="small"
          onClick={props.onSelect}
        >
          <ChatBubbleOutlineIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

/**
 * Component selector for order statuses
 * @param {any} props
 * @return {any}
 */
const OrderStatusSelect = (props: {invoice: IFarmInputInvoice}) => {
  const orderStatuses = props.invoice.orderStatus;
  const firstStatus =
    orderStatuses.find((item) => item.index === 0) ||
    props.invoice.orderStatus[0];
  const currStatus =
    orderStatuses.find((item) => item.status === 'IN_PROGRESS') ||
    props.invoice.orderStatus[0];
  const [orderStatus, setOrderStatus] = React.useState(
    currStatus ? currStatus : firstStatus,
  );
  const [tempOrderStatus, setTempOrderStatus] = React.useState(orderStatus);
  const [open, setOpen] = React.useState(false);

  const handleChange = (event: {target: {value: any}}) => {
    const selectedStatusIndex = parseInt(event.target.value);
    const selectedStatus = orderStatuses.find(
      (status) => status.index === selectedStatusIndex,
    );
    setTempOrderStatus(selectedStatus || orderStatus);
    setOpen(true);
  };

  const handleAccept = async () => {
    // noinspection UnnecessaryLocalVariableJS
    const currStatus = orderStatus;
    try {
      await apiUPDATEINPUTORDERSTATUS(props.invoice.id, tempOrderStatus.index);
      setOrderStatus(tempOrderStatus);
      setOpen(false);
    } catch (error) {
      alert('Error updating order status');
      console.error('Error updating order status: ', error);
      setOrderStatus(currStatus);
      setOpen(false);
    }
  };

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <div>
      <Select native value={orderStatus.index} onChange={handleChange}>
        {orderStatuses.map((status) => (
          <option key={status.index} value={status.index}>
            {status.description}
          </option>
        ))}
      </Select>
      <Dialog
        className="order-confirmation-dialog"
        disableEscapeKeyDown
        open={open}
        onClose={handleCancel}
      >
        <DialogTitle>
          Update order status: {props.invoice.invoiceNumber}
        </DialogTitle>
        <DialogContent className="body">
          Are you sure you want to update the order status?
        </DialogContent>
        <DialogActions>
          <Button className="cancel-button" onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            className="accept-button"
            onClick={handleAccept}
            color={'primary'}
          >
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Orders);
