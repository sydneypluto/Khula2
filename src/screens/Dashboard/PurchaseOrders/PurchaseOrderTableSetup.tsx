import {HeaderConfig, Row} from 'components/Table/KhulaSupplierTable';
import {IFarmInputPurchaseOrder} from 'constants/interfaces';
import moment from 'moment';
import {_NumberWithSpaces} from 'constants/index';
import React, {useState} from 'react';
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

export const purchaseOrderTableHeaders = (): HeaderConfig[] => [
  {
    field: 'formattedId',
    title: 'Purchase Order',
    isSortable: true,
    sortField: 'id',
    isSearchable: true,
    searchField: 'id',
    isRightAligned: true,
  },
  {
    field: 'days',
    title: 'Days',
    isSortable: true,
    isSearchable: true,
    isRightAligned: true,
  },
  {
    field: 'formattedDate',
    title: 'Date',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'mainSupplierName',
    title: 'Supplier',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'depotName',
    title: 'Depot',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'farmerFullName',
    title: 'Farmer',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'purchaseOrderStatusSelect',
    title: 'Status',
    // isSortable: true,
    // sortField: 'currOrderStatusDescription',
    // isSearchable: true,
    // searchField: 'currOrderStatusDescription',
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

const formattedPurchaseOrderId = (order: IFarmInputPurchaseOrder) =>
  `KHULA-${order.id}`;

export const purchaseOrderTableRows = (
  orders: IFarmInputPurchaseOrder[],
  onSelect: (order: IFarmInputPurchaseOrder) => any,
): Row[] =>
  orders.map((order) => ({
    ...order,
    formattedId: formattedPurchaseOrderId(order),
    days: moment().diff(new Date(parseInt(order.createdDate)), 'days'),
    formattedDate: moment(new Date(parseInt(order.createdDate))).format(
      'YYYY-MM-DD',
    ),
    mainSupplierName: order.invoice.depot?.mainSupplier?.name || '',
    depotName: order.invoice.depot?.name || '',
    farmerFullName:
      order.invoice.farmer.name + ' ' + order.invoice.farmer.surname,
    purchaseOrderStatusSelect: (
      <PurchaseOrderStatusSelect purchaseOrder={order} />
    ),
    formattedTotal: 'R ' + _NumberWithSpaces(order.invoice.total), // todo should be vat excl
    actions: <PurchaseOrderRowIcons onSelect={() => onSelect(order)} />,
  }));

export const purchaseOrderTableFilters = [];

function PurchaseOrderRowIcons(props: {onSelect: () => any}) {
  return (
    <Box display="flex" flexDirection="row">
      <Tooltip title="View purchase order" aria-label="View purchase order">
        <IconButton
          aria-label="view purchase order"
          size="small"
          onClick={props.onSelect}
        >
          <ChatBubbleOutlineIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

const purchaseOrderStatuses = [
  'Unconfirmed',
  'Stock Confirmed',
  'No Stock',
  'Stock Updates Requested ',
  'PO Created',
  'Courier / Collection Arranged',
  'Delivered',
  'Invoiced',
];

const PurchaseOrderStatusSelect = (props: {
  purchaseOrder: IFarmInputPurchaseOrder;
}) => {
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0); // todo set purchase order state

  const handleChange = (event: {target: {value: any}}) => {
    setStatusIndex(parseInt(event.target.value));
    setIsConfirmationOpen(true);
  };

  const handleAccept = async () => {
    // todo handle status change
    setIsConfirmationOpen(false);
  };

  const handleCancel = () => {
    setIsConfirmationOpen(false);
  };

  return (
    <div>
      <Select native value={statusIndex} onChange={handleChange}>
        {purchaseOrderStatuses.map((status, index: number) => (
          <option key={index} value={index}>
            {status}
          </option>
        ))}
      </Select>
      <Dialog
        className="order-confirmation-dialog"
        disableEscapeKeyDown
        open={isConfirmationOpen}
        onClose={handleCancel}
      >
        <DialogTitle>
          Update Order Status: {formattedPurchaseOrderId(props.purchaseOrder)}
        </DialogTitle>
        <DialogContent className="body">
          Are you sure you want to update the purchase order status?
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
