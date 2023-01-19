import {Box, Card, Divider, Typography} from '@material-ui/core';
import React from 'react';
import {IFarmInputInvoice} from 'constants/interfaces';
import {Skeleton} from '@material-ui/lab';
import {_NumberWithSpaces} from 'constants/index';

export function OrderLogisticsCard(props: {
  invoice?: IFarmInputInvoice;
  isLoading?: boolean;
}) {
  if (props.isLoading)
    return <Skeleton variant="rect" height={200} style={{borderRadius: 8}} />;
  if (!props.invoice) return null;
  const {invoice} = props;
  const showCourierCost = invoice?.orders.some(
    (order) => order.logisticsTypeName === 'Courier Guy Delivery',
  );
  return (
    <>
      {showCourierCost && (
        <Box marginLeft={2} marginBottom={1}>
          <Typography variant={'body2'} color={'textSecondary'}>
            Estimated courier cost: R{' '}
            {_NumberWithSpaces(invoice?.logisticsCost)}
          </Typography>
        </Box>
      )}
      <Card className="order-logistics-card" variant="outlined">
        <Box className="row">
          <Box className="product-container">
            <Typography className="bold" variant="body2">
              Product
            </Typography>
          </Box>
          <Box className="quantity-container">
            <Typography className="bold" variant="body2">
              Qty
            </Typography>
          </Box>
          <Box className="logistics-name-container">
            <Typography className="bold" variant="body2">
              Logistics Type
            </Typography>
          </Box>
        </Box>
        {invoice.orders.map((order) => (
          <div key={order.id}>
            <Divider />
            <Box className="row">
              <Box className="product-container">
                <Typography variant="body2" color="textSecondary">
                  {order.product.name}
                </Typography>
              </Box>
              <Box className="quantity-container">
                <Typography variant="body2" color="textSecondary">
                  {order.quantity}
                </Typography>
              </Box>
              <Box className="logistics-name-container">
                <Typography variant="body2" color="textSecondary">
                  {order.logisticsTypeName || invoice.deliveryType}
                </Typography>
              </Box>
            </Box>
          </div>
        ))}
      </Card>
    </>
  );
}
