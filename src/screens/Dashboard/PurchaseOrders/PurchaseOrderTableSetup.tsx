import {
  FilterGroup,
  HeaderConfig,
  Row,
} from 'components/Table/KhulaSupplierTable';
import {
  IFarmInputPurchaseOrder,
  IGenericType,
  IQuoteSupportingDocumentInput,
} from 'constants/interfaces';
import moment from 'moment';
import {
  _NumberWithSpaces,
  IPurchaseOrderStatus,
  EPurchaseOrderSupportingDocs,
  VAT,
} from 'constants/index';
import React, {useMemo, useState} from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Select,
  Tooltip,
} from '@material-ui/core';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import {
  apiGetPurchaseOrder,
  apiGpayWalletTransfer,
  apiSavePurchaseOrderSupportingDocument,
  apiUpdatePurchaseOrderStatus,
} from 'constants/Api';
import {reduxUpdatePurchaseOrder} from 'appredux/actions';
import {AddOrUpdateSupportingDocumentDialog} from 'components/SupportingDocuments/SupportingDocuments';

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
    title: 'Progress',
    isSortable: true,
    sortField: 'currStatusName',
    isSearchable: true,
    searchField: 'currStatusName',
    isRightAligned: false,
  },
  {
    field: 'formattedTotal',
    title: 'Total (R)',
    sortField: 'totalExclVat',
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

export const formattedPurchaseOrderId = (order: IFarmInputPurchaseOrder) =>
  `KHULA-${order.id}`;

export const purchaseOrderTotal = (order: IFarmInputPurchaseOrder) => {
  if (order.invoice.vatExempt) return order.invoice.total;
  const lineItemsExclVat = order.invoice.orders.map((order) => ({
    ...order,
    price: order.price / (1 + VAT),
  }));
  const lineItemTotal = lineItemsExclVat.reduce(
    (prev, curr) =>
      prev + parseFloat(curr.price as any) * parseFloat(curr.quantity as any),
    0,
  );
  return lineItemTotal + (order.invoice.logisticsCost || 0);
};

export const purchaseOrderTableRows = (
  orders: IFarmInputPurchaseOrder[],
  statuses: IGenericType[],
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
      <PurchaseOrderStatusSelect
        purchaseOrder={order}
        purchaseOrderStatuses={statuses}
      />
    ),
    currStatusName: getCurrentPurchaseOrderStatus(order, statuses),
    statusIndicator: getPurchaseOrderStatusIndicator(
      order,
      getCurrentPurchaseOrderStatus(order, statuses),
    ),
    totalExclVat: purchaseOrderTotal(order),
    formattedTotal: 'R ' + _NumberWithSpaces(purchaseOrderTotal(order)),
    actions: <PurchaseOrderRowIcons onSelect={() => onSelect(order)} />,
  }));

const statusFilterGroup: FilterGroup = {
  name: 'Status',
  filters: [
    {
      field: 'statusIndicator',
      value: 'default',
      title: 'Default',
    },
    {
      field: 'statusIndicator',
      value: 'warning',
      title: 'Warning',
    },
    {
      field: 'statusIndicator',
      value: 'error',
      title: 'Failure',
    },
    {
      field: 'statusIndicator',
      value: 'success',
      title: 'Success',
    },
  ],
};

export const purchaseOrderTableFilters = [statusFilterGroup];

const PurchaseOrderRowIcons=(props: {onSelect: () => any})=> {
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

const PurchaseOrderStatusSelect = (props: {
  purchaseOrder: IFarmInputPurchaseOrder;
  purchaseOrderStatuses: IGenericType[];
}) => {
  const currStatus = useMemo(() => {
    return getCurrentPurchaseOrderStatus(
      props.purchaseOrder,
      props.purchaseOrderStatuses,
    );
  }, [props.purchaseOrder]);

  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [isDeliveryNoteUploadOpen, setIsDeliveryNoteUploadOpen] = useState(
    false,
  );
  const [isUploadingDeliveryNote, setIsUploadingDeliveryNote] = useState(false);
  const [isInvoiceUploadOpen, setIsInvoiceUploadOpen] = useState(false);
  const [isUploadingInvoice, setIsUploadingInvoice] = useState(false);
  const [statusId, setStatusId] = useState<number>(currStatus?.id);

  const handleChange = (event: {target: {value: any}}) => {
    const statusId = parseInt(event.target.value);
    setStatusId(statusId);
    if (statusId === IPurchaseOrderStatus.Delivered)
      setIsDeliveryNoteUploadOpen(true);
    else if (statusId === IPurchaseOrderStatus.Invoiced)
      setIsInvoiceUploadOpen(true);
    else setIsConfirmationOpen(true);
  };

  const handleAccept = async () => {
    apiUpdatePurchaseOrderStatus(props.purchaseOrder.id, statusId)
      .then((updatedPurchaseOrder) =>
        reduxUpdatePurchaseOrder(updatedPurchaseOrder),
      )
      .catch((error) => {
        alert('Error updating order status');
        console.error('Error updating order status: ', error);
        setStatusId(currStatus?.id);
      })
      .finally(() => setIsConfirmationOpen(false));
  };

  const handleCancel = () => {
    setIsConfirmationOpen(false);
    setIsDeliveryNoteUploadOpen(false);
    setIsInvoiceUploadOpen(false);
    setStatusId(currStatus?.id);
  };

  const handleDeliveryNoteUpload = async (
    document: IQuoteSupportingDocumentInput,
  ) => {
    setIsUploadingDeliveryNote(true);
    return apiSavePurchaseOrderSupportingDocument({
      ...document,
      purchaseOrderId: props.purchaseOrder.id,
      title: EPurchaseOrderSupportingDocs.DeliveryNote,
    })
      .then(handleAccept)
      .catch((error) => {
        alert('Error updating order status');
        console.error('Error updating order status: ', error);
        setStatusId(currStatus?.id);
      })
      .finally(() => setIsUploadingDeliveryNote(false));
  };

  const handleInvoiceUpload = async (
    document: IQuoteSupportingDocumentInput,
  ) => {
    setIsUploadingInvoice(true);
    return apiSavePurchaseOrderSupportingDocument({
      ...document,
      purchaseOrderId: props.purchaseOrder.id,
      title: EPurchaseOrderSupportingDocs.Invoice,
    })
      .then(() => {
        // transfer GPAY money on PO invoiced
        if (
          !props.purchaseOrder.gpayReceiptNo &&
          !props.purchaseOrder.expectedPaymentDate
        )
          return apiGpayWalletTransfer(props.purchaseOrder.id)
            .then(() => apiGetPurchaseOrder({id: props.purchaseOrder.id}))
            .then(reduxUpdatePurchaseOrder);
      })
      .then(handleAccept)
      .catch((error) => {
        alert('Error updating order status');
        console.error('Error updating order status: ', error);
        setStatusId(currStatus?.id);
      })
      .finally(() => setIsUploadingInvoice(false));
  };

  const findStatus = (id: number) => {
    return props.purchaseOrderStatuses.find((status) => status.id == id);
  };

  return (
    <div>
      <Select
        className={'purchase-order-status-select'}
        value={statusId}
        onChange={handleChange}
        renderValue={(statusId) => (
          <Chip
            label={findStatus(statusId as number)?.name || ''}
            size="small"
            className={getPurchaseOrderStatusIndicator(
              props.purchaseOrder,
              findStatus(statusId as number)!,
            )}
          />
        )}
      >
        {props.purchaseOrderStatuses.map((status) => (
          <MenuItem key={status.id} value={status.id}>
            {status.name}
          </MenuItem>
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
      <AddOrUpdateSupportingDocumentDialog
        open={isDeliveryNoteUploadOpen}
        isLoading={isUploadingDeliveryNote}
        document={{
          title: EPurchaseOrderSupportingDocs.DeliveryNote,
        }}
        onUpdate={handleDeliveryNoteUpload}
        onCancel={handleCancel}
        titleOptions={[EPurchaseOrderSupportingDocs.DeliveryNote]}
      />
      <AddOrUpdateSupportingDocumentDialog
        open={isInvoiceUploadOpen}
        isLoading={isUploadingInvoice}
        document={{
          title: EPurchaseOrderSupportingDocs.Invoice,
          // url: 'https://storage.googleapis.com/khula-farmer-profiles/nulandi-images/subcategories/CCMBRSD.png',
        }}
        onUpdate={handleInvoiceUpload}
        onCancel={handleCancel}
        titleOptions={[EPurchaseOrderSupportingDocs.Invoice]}
      />
    </div>
  );
};

const getPurchaseOrderStatusIndicator = (
  purchaseOrder: IFarmInputPurchaseOrder,
  currStatus?: IGenericType,
): 'default' | 'warning' | 'error' | 'success' => {
  const days = moment().diff(
    new Date(parseInt(purchaseOrder.createdDate)),
    'days',
  );

  const successStates = [
    IPurchaseOrderStatus.Delivered,
    IPurchaseOrderStatus.Invoiced,
    IPurchaseOrderStatus.Paid,
  ];

  const statusId = parseInt(currStatus?.id);

  if (successStates.includes(statusId)) return 'success';
  if (days > 7) return 'error';
  if (
    (days > 1 && statusId === IPurchaseOrderStatus.Unconfirmed) ||
    statusId == IPurchaseOrderStatus.NoStock ||
    (days > 3 && statusId < IPurchaseOrderStatus.CourierCollectionArranged)
  ) {
    return 'warning';
  }
  return 'default';
};

const getCurrentPurchaseOrderStatus = (
  purchaseOrder: IFarmInputPurchaseOrder,
  purchaseOrderStatuses: IGenericType[],
): IGenericType | undefined => {
  const statusUpdates = purchaseOrder.statusUpdates.sort(
    (a, b) => parseInt(a.date) - parseInt(b.date),
  );
  if (statusUpdates.length === 0)
    return purchaseOrderStatuses.sort(
      (a, b) => parseInt(a.id) - parseInt(b.id),
    )[0];
  return statusUpdates[statusUpdates.length - 1].status;
};
