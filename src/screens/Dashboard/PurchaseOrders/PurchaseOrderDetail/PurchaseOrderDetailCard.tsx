import {Box, Card, Divider, Typography} from '@material-ui/core';
import React from 'react';
import {
  IFarmInputInvoice,
  IFarmInputPurchaseOrder,
  IGenericType,
} from 'constants/interfaces';
import {Skeleton} from '@material-ui/lab';
import moment from 'moment';
import {_NumberWithSpaces} from 'constants/index';
import {Link} from 'react-router-dom';
import {purchaseOrderTotal} from 'screens/Dashboard/PurchaseOrders/PurchaseOrderTableSetup';

export function PurchaseOrderDetailCard(props: {
  purchaseOrder?: IFarmInputPurchaseOrder;
  invoiceExclVat?: IFarmInputInvoice;
  purchaseOrderStatuses: IGenericType[];
  isLoading?: boolean;
}) {
  if (props.isLoading)
    return <Skeleton variant="rect" height={200} style={{borderRadius: 8}} />;

  const currStatus = () => {
    if (!props.purchaseOrder) return undefined;
    const statusUpdates = props.purchaseOrder.statusUpdates.sort(
      (a, b) => parseInt(a.date) - parseInt(b.date),
    );
    if (statusUpdates.length === 0)
      return props.purchaseOrderStatuses.sort(
        (a, b) => parseInt(a.id) - parseInt(b.id),
      )[0];
    return statusUpdates[statusUpdates.length - 1].status;
  };

  if (!props.purchaseOrder) return null;
  const {purchaseOrder} = props;

  const formatDate = (date: Date): string => {
    return moment(date).format('YYYY-MM-DD');
  };
  const purchaseOrderDate = (purchaseOrder: IFarmInputPurchaseOrder) => {
    return formatDate(new Date(parseInt(purchaseOrder.createdDate)));
  };
  const findStatusName = (id: number) => {
    return (
      props.purchaseOrderStatuses.find((status) => status.id === id)?.name || ''
    );
  };
  const productTotal = () => {
    if (!props.invoiceExclVat) return '';
    return props.invoiceExclVat.orders.reduce(
      (total, order) => total + order.price * order.quantity,
      0,
    );
  };
  return (
    <Card className="farmer-detail-card" variant="outlined">
      <Box className="row">
        <Box className="title-container">
          <Typography variant="subtitle2">Date</Typography>
        </Box>
        <Box className="value-container">
          <Typography variant="body2" color="textSecondary">
            {purchaseOrderDate(purchaseOrder)}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <Box className="row">
        <Box className="title-container">
          <Typography variant="subtitle2">Invoice</Typography>
        </Box>
        <Box className="value-container">
          <Link
            to={`/orders/${purchaseOrder?.invoice.id}`}
            className="list-item"
          >
            <Typography variant="body2" color="textSecondary">
              {purchaseOrder?.invoice.invoiceNumber}
            </Typography>
          </Link>
        </Box>
      </Box>
      <Divider />
      <Box className="row">
        <Box className="title-container">
          <Typography variant="subtitle2">Supplier</Typography>
        </Box>
        <Box className="value-container">
          <Typography variant="body2" color="textSecondary">
            {purchaseOrder.invoice.depot?.mainSupplier?.name}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <Box className="row">
        <Box className="title-container">
          <Typography variant="subtitle2">Depot</Typography>
        </Box>
        <Box className="value-container">
          <Typography variant="body2" color="textSecondary">
            {purchaseOrder?.invoice.depot.name}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <Box className="row">
        <Box className="title-container">
          <Typography variant="subtitle2">Status</Typography>
        </Box>
        <Box className="value-container">
          <Typography variant="body2" color="textSecondary">
            {findStatusName(currStatus()?.id || -1)}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <Box className="row">
        <Box className="title-container">
          <Typography variant="subtitle2">Num Items</Typography>
        </Box>
        <Box className="value-container">
          <Typography variant="body2" color="textSecondary">
            {purchaseOrder?.invoice.orders.length}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <Box className="row">
        <Box className="title-container">
          <Typography variant="subtitle2">Products</Typography>
        </Box>
        <Box className="value-container">
          <Typography variant="body2" color="textSecondary">
            R {_NumberWithSpaces(productTotal())}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <Box className="row">
        <Box className="title-container">
          <Typography variant="subtitle2">Logistics</Typography>
        </Box>
        <Box className="value-container">
          <Typography variant="body2" color="textSecondary">
            R {_NumberWithSpaces(purchaseOrder?.invoice.logisticsCost || 0)}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <Box className="row">
        <Box className="title-container">
          <Typography variant="subtitle2">Total</Typography>
        </Box>
        <Box className="value-container">
          <Typography variant="body2" color="textSecondary">
            R {_NumberWithSpaces(purchaseOrderTotal(purchaseOrder))}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}
