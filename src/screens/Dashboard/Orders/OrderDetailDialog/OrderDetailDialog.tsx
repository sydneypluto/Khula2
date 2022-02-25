import {
  IFarmInputInvoice,
  IFarmInputOrder,
  IFarmInputProduct,
  IInputMessage,
  ISupplierUserProfile,
} from 'constants/interfaces';
import Dialog from '@material-ui/core/Dialog';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import {Box, Grid, Paper, Typography} from '@material-ui/core';
import React, {useEffect, useState} from 'react';
import {TransitionProps} from '@material-ui/core/transitions';
import Slide from '@material-ui/core/Slide';
import {OrderChat} from 'screens/Dashboard/Orders/OrderChat/OrderChat';
import {
  apiGetInputProductsSummary,
  apiGETORDERMESSAGES,
  apiSENDREPLACEMENTORDERMESSAGE,
  apiSENDTEXTORDERMESSAGE,
} from 'constants/Api';
import {FarmDetailCard} from 'screens/Dashboard/Orders/FarmerDetailCard/FarmDetailCard';
import {OrderProducts} from 'screens/Dashboard/Orders/OrderProducts/OrderProducts';

export function OrderDetailDialog(props: {
  isOpen: boolean;
  user: ISupplierUserProfile;
  invoice?: IFarmInputInvoice;
  onClose: () => any;
}) {
  const {user, invoice, isOpen, onClose} = props;

  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  // eslint-disable-next-line no-unused-vars
  const [isRefreshingMessages, setIsRefreshingMessages] = useState<boolean>(
    false,
  );
  const [messages, setMessages] = useState<IInputMessage[]>([]);

  const [isLoadingAllProducts, setIsLoadingAllProducts] = useState<boolean>(
    false,
  );
  const [allProducts, setAllProducts] = useState<IFarmInputProduct[]>([]);

  const loadMessages = (invoiceId: number) => {
    setIsLoadingMessages(true);
    apiGETORDERMESSAGES(invoiceId)
      .then(setMessages)
      .catch((error) => {
        alert('Error loading messages. Please try again later');
        console.error(error);
      })
      .then(() => setIsLoadingMessages(false));
  };

  const refreshMessages = (invoiceId: number) => {
    setIsRefreshingMessages(true);
    apiGETORDERMESSAGES(invoiceId)
      .then(setMessages)
      .catch((error) => {
        alert('Error loading messages. Please try again later');
        console.error(error);
      })
      .then(() => setIsRefreshingMessages(false));
  };

  const handleTextMessageSend = (invoiceId: number, text: string) => {
    apiSENDTEXTORDERMESSAGE(invoiceId, text)
      .then((response) => {
        if (response.success) refreshMessages(invoiceId);
        else throw new Error(response.message);
      })
      .catch((error) => {
        alert('Error sending message');
        console.error(error);
      });
  };

  // load on mount
  useEffect(() => {
    if (invoice) loadMessages(invoice.id);
  }, [invoice]);

  const loadAllProducts = () => {
    setIsLoadingAllProducts(true);
    apiGetInputProductsSummary(props.user)
      .then(setAllProducts)
      .catch((error) => {
        alert('Error loading products. Please try again later');
        console.error(error);
      })
      .then(() => setIsLoadingAllProducts(false));
  };

  const handleOrderUpdates = (updatedOrders: IFarmInputOrder[]) => {
    const promises = updatedOrders
      .map((order) => ({
        invoiceId: invoice!.id,
        orderId: order.id,
        quantity: order.quantity,
        price: order.price,
        replacementProductStockCode: order.product.stockCode,
      }))
      .map((orderReplacement) =>
        apiSENDREPLACEMENTORDERMESSAGE(orderReplacement),
      );

    Promise.all(promises)
      .then(() => refreshMessages(invoice!.id))
      .catch((error) => {
        alert('Error updating order');
        console.error(error);
      });
  };

  useEffect(() => {
    if (!allProducts?.length) loadAllProducts();
  }, []);

  if (!invoice) return null;

  return (
    <Dialog
      fullScreen
      open={isOpen}
      onClose={onClose}
      TransitionComponent={Transition}
      className="order-detail-dialog"
    >
      <AppBar className="app-bar" elevation={0}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={onClose}
            aria-label="close"
          >
            <CloseIcon />
          </IconButton>
          <Typography variant="h6" className="title">
            {invoice.invoiceNumber}
          </Typography>
        </Toolbar>
      </AppBar>
      <Grid container className="container">
        <Grid item xs={5} className="grid-column">
          <Paper className="order-info-container" variant="outlined">
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">Farm Details</Typography>
              </Box>
              <FarmDetailCard farmer={invoice.farmer} />
            </Box>
            <Box className="order-products-container-2">
              <Box className="header-container">
                <Typography variant="subtitle1">Order Details</Typography>
              </Box>
              <OrderProducts
                isLoading={isLoadingAllProducts}
                invoice={invoice}
                allInputProducts={allProducts}
                onOrderUpdate={handleOrderUpdates}
              />
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={7} className="grid-column">
          <OrderChat
            isLoading={isLoadingMessages}
            isRefreshing={isRefreshingMessages}
            myProfilePicture={user.pictureUrl}
            invoice={invoice}
            messages={messages}
            onMessageSend={(text) => handleTextMessageSend(invoice.id, text)}
          />
        </Grid>
      </Grid>
    </Dialog>
  );
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {children?: React.ReactElement},
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
