import {
  ActiveFilterState,
  FilterGroup,
  HeaderConfig,
  Row,
} from 'components/Table/KhulaSupplierTable';
import {IFarmInputInvoice} from 'constants/interfaces';
import moment from 'moment';
import {_NumberWithSpaces} from 'constants/index';
import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Select,
  Tooltip,
} from '@material-ui/core';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import {
  apiGetDepotOrder,
  apiUpdateInputOrderPaymentStatus,
  apiUpdateInputOrderStatus,
} from 'constants/Api';
import {reduxUpdateInvoice} from 'appredux/actions';

export const orderTableHeaders = (isAdmin: boolean): HeaderConfig[] => [
  {
    field: 'invoiceNumber',
    title: 'Order',
    isSortable: true,
    sortField: 'id',
    isSearchable: true,
    searchField: 'id',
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
    field: 'formattedPaymentStatus',
    title: 'Payment Status',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'formattedDeliveryType',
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

export const orderTableRows = (
  canWriteOrders: boolean,
  canManageOrderPayments: boolean,
  orders: IFarmInputInvoice[],
  onSelect: (order: IFarmInputInvoice) => any,
): Row[] =>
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
    formattedPaymentStatus: canManageOrderPayments ? (
      <PaymentStatusSelect invoice={invoice} />
    ) : invoice.isPaid ? (
      'Paid'
    ) : (
      'Unpaid'
    ),
    formattedDeliveryType: getFormattedDeliveryType(invoice),
    orderStatusSelect: (
      <OrderStatusSelect invoice={invoice} disabled={!canWriteOrders} />
    ),
    actions: <OrderRowIcons onSelect={() => onSelect(invoice)} />,
  }));

function getFormattedDeliveryType(invoice: IFarmInputInvoice) {
  const orderLogisticsTypes = invoice.orders.map(
    (order) => order.logisticsTypeName,
  );
  if (orderLogisticsTypes.includes('Supplier Custom')) return 'Custom';
  if (orderLogisticsTypes.includes('Courier Guy Delivery'))
    return 'Courier Guy Delivery';
  if (orderLogisticsTypes.includes('Free Delivery')) return 'Delivery';
  if (orderLogisticsTypes.includes('Pick Up')) return 'Collection';
  return invoice.deliveryType;
}

const deliveryTypeFilterGroup: FilterGroup = {
  name: 'Delivery Type',
  filters: [
    {
      field: 'formattedDeliveryType',
      value: 'Supplier Custom',
      title: 'Custom',
    },
    {
      field: 'formattedDeliveryType',
      value: 'Courier Guy Delivery',
      title: 'Courier Guy Delivery',
    },
    {
      field: 'formattedDeliveryType',
      value: 'Collection',
      title: 'Collection',
    },
    {
      field: 'formattedDeliveryType',
      value: 'Delivery',
      title: 'Delivery',
    },
  ],
};

const paymentStatusFilterGroup: FilterGroup = {
  name: 'Payment Status',
  filters: [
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
  ],
};

export const orderTableFilters = [
  deliveryTypeFilterGroup,
  paymentStatusFilterGroup,
];

export const getDefaultPaidFilter = (isPaid: boolean): ActiveFilterState => {
  return {
    filterGroupId: paymentStatusFilterGroup.name,
    filterIndex: isPaid ? 0 : 1,
  };
};

function OrderRowIcons(props: {onSelect: () => any}) {
  return (
    <Box display="flex" flexDirection="row">
      <Tooltip title="View order" aria-label="View order">
        <IconButton
          aria-label="view order"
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
 * Component selector for payment status
 * @param {any} props
 * @return {any}
 */
const PaymentStatusSelect = (props: {invoice: IFarmInputInvoice}) => {
  const [isPaid, setIsPaid] = React.useState(props.invoice.isPaid);
  const [tempIsPaid, setTempIsPaid] = React.useState(props.invoice.isPaid);
  const [open, setOpen] = React.useState(false);

  const handleChange = (event: {target: {value: any}}) => {
    setTempIsPaid(event.target.value === '1');
    setOpen(true);
  };

  const handleAccept = async () => {
    try {
      await apiUpdateInputOrderPaymentStatus(props.invoice.id, tempIsPaid);
      await apiGetDepotOrder(props.invoice.id).then((invoice) =>
        reduxUpdateInvoice(invoice),
      );
      setIsPaid(tempIsPaid);
      setOpen(false);
    } catch (error) {
      alert('Error updating order payment status');
      console.error('Error updating order payment status: ', error);
      setOpen(false);
    }
  };

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <div>
      <Select native value={isPaid ? '1' : '0'} onChange={handleChange}>
        <option value={'0'}>Unpaid</option>
        <option value={'1'}>Paid</option>
      </Select>
      <Dialog
        className="order-confirmation-dialog"
        disableEscapeKeyDown
        open={open}
        onClose={handleCancel}
      >
        <DialogTitle>
          Update order payment status: {props.invoice.invoiceNumber}
        </DialogTitle>
        <DialogContent className="body">
          Are you sure you want to update the order payment status?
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

/**
 * Component selector for order statuses
 * @param {any} props
 * @return {any}
 */
const OrderStatusSelect = (props: {
  invoice: IFarmInputInvoice;
  disabled: boolean;
}) => {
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
      await apiUpdateInputOrderStatus(props.invoice.id, tempOrderStatus.index);
      await apiGetDepotOrder(props.invoice.id).then((invoice) =>
        reduxUpdateInvoice(invoice),
      );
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
      <Select
        native
        value={orderStatus.index}
        onChange={handleChange}
        disabled={props.disabled}
      >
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
