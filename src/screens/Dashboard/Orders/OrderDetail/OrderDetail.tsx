import {
  IFarmInputInvoice,
  IFarmInputOrder,
  IFarmInputPurchaseOrder,
  IInputMessage,
  ISupplierUserProfile,
  ISupportingDocumentInput,
} from 'constants/interfaces';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Hidden,
  Paper,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from '@material-ui/core';
import React, {useCallback, useEffect, useState} from 'react';
import {OrderChat} from 'screens/Dashboard/Orders/OrderChat/OrderChat';
import {
  apiSavePurchaseOrder,
  apiDeleteInvoiceSupportingDocument,
  apiGetDepotOrder,
  apiGetInputProducts,
  apiGetInvoiceSupportingDocuments,
  apiGETORDERMESSAGES,
  apiGetPurchaseOrder,
  apiSaveInvoiceSupportingDocument,
  apiSENDREPLACEMENTORDERMESSAGE,
  apiSENDTEXTORDERMESSAGE,
} from 'constants/Api';
import {FarmDetailCard} from 'screens/Dashboard/Orders/FarmerDetailCard/FarmDetailCard';
import {OrderProducts} from 'screens/Dashboard/Orders/OrderProducts/OrderProducts';
import {Route} from 'react-router-dom';
import {OrderDetailCard} from 'screens/Dashboard/Orders/OrderDetailCard/OrderDetailCard';
import GetAppIcon from '@material-ui/icons/GetApp';
import LibraryAddIcon from '@material-ui/icons/LibraryAdd';
import {NavigationService} from 'services/index';
import moment, {Moment} from 'moment';
import {reduxAddPurchaseOrder, reduxSetProducts} from 'appredux/actions';
import {ProductState} from 'appredux/reducers/reducer-products';
import {useSocketEvents} from 'appsockets/SocketEventProvider';
import {PermissionsService} from 'services/PermissionsService';
import {ESupplierUserPermissions} from 'constants/index';
import {OrderLogisticsCard} from 'screens/Dashboard/Orders/OrderLogisticsCard/OrderLogisticsCard';
import {SupportingDocuments} from 'components/SupportingDocuments/SupportingDocuments';
import {Breakpoint} from '@material-ui/core/styles/createBreakpoints';
import NoteAddIcon from '@material-ui/icons/NoteAdd';
import AssignmentIcon from '@material-ui/icons/Assignment';
import {
  KeyboardDatePicker,
  MuiPickersUtilsProvider,
} from '@material-ui/pickers';
import MomentUtils from '@date-io/moment';
import {CreditNoteCard} from 'screens/Dashboard/Orders/CreditNote/CreditNoteCard';
export const OrderDetail=(props: {
  user: ISupplierUserProfile;
  invoiceId: number;
  productState: ProductState;
  width: Breakpoint;
})=> {
  const {user, invoiceId} = props;

  const [tabIndex, setTabIndex] = useState(0);
  const showTabs = props.width === 'xs' || props.width === 'sm';

  const [isLoadingInvoice, setIsLoadingInvoice] = useState(false);
  const [invoice, setInvoice] = useState<IFarmInputInvoice>();
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [isRefreshingMessages, setIsRefreshingMessages] = useState(false);
  const [messages, setMessages] = useState<IInputMessage[]>([]);

  const [isLoadingAllProducts, setIsLoadingAllProducts] = useState(false);
  const [isLoadingPurchaseOrder, setIsLoadingPurchaseOrder] = useState(false);
  const [purchaseOrder, setPurchaseOrder] = useState<IFarmInputPurchaseOrder>();
  const [
    showCreatePurchaseOrderConfirmation,
    setShowCreatePurchaseOrderConfirmation,
  ] = useState<boolean>(false);

  const {newInvoiceMessage} = useSocketEvents();

  const loadInvoice = useCallback((invoiceId: number) => {
    setIsLoadingInvoice(true);
    apiGetDepotOrder(invoiceId)
      .then(setInvoice)
      .catch((error) => {
        alert('Error loading invoice. Please try again later');
        console.error(error);
      })
      .finally(() => setIsLoadingInvoice(false));
  }, []);

  useEffect(() => {
    loadInvoice(invoiceId);
  }, [invoiceId, loadInvoice]);

  const loadMessages = useCallback((invoiceId: number) => {
    setIsLoadingMessages(true);
    apiGETORDERMESSAGES(invoiceId)
      .then(setMessages)
      .catch((error) => {
        alert('Error loading messages. Please try again later');
        console.error(error);
      })
      .finally(() => setIsLoadingMessages(false));
  }, []);

  const loadPurchaseOrder = useCallback((invoiceId: number) => {
    setIsLoadingPurchaseOrder(true);
    apiGetPurchaseOrder({invoiceId})
      .then(setPurchaseOrder)
      .catch((error) => {
        alert('Error loading purchase order. Please try again later');
        console.error(error);
      })
      .finally(() => setIsLoadingPurchaseOrder(false));
  }, []);

  useEffect(() => {
    loadPurchaseOrder(invoiceId);
  }, [invoiceId, loadPurchaseOrder]);

  const refreshMessages = useCallback((invoiceId: number) => {
    setIsRefreshingMessages(true);
    apiGETORDERMESSAGES(invoiceId)
      .then(setMessages)
      .catch((error) => {
        alert('Error loading messages. Please try again later');
        console.error(error);
      })
      .then(() => setIsRefreshingMessages(false));
  }, []);

  const handleTextMessageSend = useCallback(
    (invoiceId: number, text: string) => {
      apiSENDTEXTORDERMESSAGE(invoiceId, text)
        .then((response) => {
          if (response.success) refreshMessages(invoiceId);
          else throw new Error(response.message);
        })
        .catch((error) => {
          alert('Error sending message');
          console.error(error);
        });
    },
    [refreshMessages],
  );

  // load on mount
  useEffect(() => {
    loadMessages(invoiceId);
  }, [invoiceId, loadMessages]);

  useEffect(() => {
    if (newInvoiceMessage?.invoice.id == invoiceId) {
      refreshMessages(invoiceId);
    }
  }, [newInvoiceMessage]);

  const loadAllProducts = useCallback(() => {
    const {user, productState} = props;
    const {lastUpdate, products} = productState;

    const productsAreExpired = moment(lastUpdate).isBefore(
      moment().subtract(8, 'hours'),
    );
    const noProducts = !products?.length;

    if (productsAreExpired || noProducts) {
      setIsLoadingAllProducts(true);
      apiGetInputProducts(user)
        .then((products) => reduxSetProducts(products))
        .catch((error) => {
          alert('Error loading products. Please try again later');
          console.error(error);
        })
        .finally(() => setIsLoadingAllProducts(false));
    }
  }, []);

  useEffect(loadAllProducts, [loadAllProducts]);

  const handleOrderUpdates = (updatedOrders: IFarmInputOrder[]) => {
    const promises = updatedOrders
      .map((order) => ({
        invoiceId: invoiceId,
        orderId: order.id,
        quantity: order.quantity,
        price: order.price,
        replacementProductStockCode: order.product.stockCode,
      }))
      .map((orderReplacement) =>
        apiSENDREPLACEMENTORDERMESSAGE(orderReplacement),
      );

    Promise.all(promises)
      .then(() => refreshMessages(invoiceId))
      .catch((error) => {
        alert('Error updating order');
        console.error(error);
      });
  };

  const handleDownload = () => {
    const url = createCacheAvoidingUrl(invoice!.documentUrl || ''); // todo pdf cache should be fixed on BE for all apps
    const newWindow = window.open(url, '_blank');
    if (newWindow) newWindow.opener = null;
  };

  const createCacheAvoidingUrl=(url: string)=> {
    const searchParamToAvoidCache = `date=${new Date().getTime()}`;
    const appendChar = url.includes('?') ? '&' : '?';
    return `${url}${appendChar}${searchParamToAvoidCache}`;
  }

  const handleCopyQuote = () => {
    NavigationService.navigate('/create-quote?invoice=' + invoiceId);
  };

  const activeProducts = props.productState.products.filter(
    (product) => product.isActive,
  );

  const loadSupportingDocuments = useCallback(() => {
    return apiGetInvoiceSupportingDocuments(invoiceId);
  }, [invoiceId]);
  const updateSupportingDocument = useCallback(
    (document: ISupportingDocumentInput) => {
      return apiSaveInvoiceSupportingDocument({invoiceId, ...document}).then(
        () => undefined,
      );
    },
    [invoiceId],
  );
  const removeSupportingDocument = useCallback(
    (documentId: string | number) => {
      return apiDeleteInvoiceSupportingDocument(documentId).then(
        () => undefined,
      );
    },
    [],
  );

  const handleViewPurchaseOrder = () => {
    NavigationService.navigate('/purchase-orders/' + purchaseOrder?.id);
  };

  const permissions = new PermissionsService(props.user);
  const canWriteOrder = permissions.hasPermission(
    ESupplierUserPermissions.ORDER_WRITE,
  );
  const canWriteQuote = permissions.hasPermission(
    ESupplierUserPermissions.QUOTE_WRITE,
  );
  const canReadChat = permissions.hasPermission(
    ESupplierUserPermissions.ORDER_CHAT_READ,
  );
  const canWriteChat = permissions.hasPermission(
    ESupplierUserPermissions.ORDER_CHAT_WRITE,
  );
  const canWriteDocs = permissions.hasPermission(
    ESupplierUserPermissions.ORDER_MANAGE_DOCUMENTS,
  );
  const canReadAndWritePurchaseOrders = props.user.isAECI;

  return (
    <div
      // fullScreen
      // open={isOpen}
      // onClose={onClose}
      // TransitionComponent={Transition}
      className="order-detail"
    >
      <AppBar className="app-bar" elevation={0}>
        <Toolbar>
          <Route
            render={({history}) => (
              <IconButton
                edge="start"
                color="inherit"
                onClick={() =>
                  history.location.key
                    ? history.goBack()
                    : history.replace('/orders')
                }
                aria-label="close"
              >
                <CloseIcon />
              </IconButton>
            )}
          />
          <Typography variant="h6" className="title">
            Invoice {invoice?.invoiceNumber}
          </Typography>
          {invoice?.documentUrl && (
            <Tooltip title="Download" aria-label="download">
              <IconButton
                edge="start"
                color="inherit"
                onClick={handleDownload}
                aria-label="close"
              >
                <GetAppIcon />
              </IconButton>
            </Tooltip>
          )}
          <Hidden xsDown>
            {canWriteQuote && (
              <Tooltip title="Copy To New Quote" aria-label="copy to new quote">
                <IconButton
                  edge="start"
                  color="inherit"
                  onClick={handleCopyQuote}
                  aria-label="copy to new quote"
                  style={{marginLeft: 4}}
                >
                  <LibraryAddIcon />
                </IconButton>
              </Tooltip>
            )}
          </Hidden>
          {canReadAndWritePurchaseOrders &&
            !isLoadingPurchaseOrder &&
            !purchaseOrder && (
              <Tooltip
                title="Create Purchase Order"
                aria-label="create purchase order"
              >
                <IconButton
                  edge="start"
                  color="inherit"
                  onClick={() => setShowCreatePurchaseOrderConfirmation(true)}
                  aria-label="create purchase order"
                  style={{marginLeft: 4}}
                >
                  <NoteAddIcon />
                </IconButton>
              </Tooltip>
            )}
          {canReadAndWritePurchaseOrders &&
            !isLoadingPurchaseOrder &&
            purchaseOrder && (
              <Tooltip
                title="View Purchase Order"
                aria-label="view purchase order"
              >
                <IconButton
                  edge="start"
                  color="inherit"
                  onClick={handleViewPurchaseOrder}
                  aria-label="view purchase order"
                  style={{marginLeft: 4}}
                >
                  <AssignmentIcon />
                </IconButton>
              </Tooltip>
            )}
        </Toolbar>
      </AppBar>
      <AppBar
        position="relative"
        elevation={0}
        variant="outlined"
        className="tabs-container"
        style={{display: showTabs ? '' : 'none'}}
      >
        <Tabs
          value={tabIndex}
          onChange={(event: React.ChangeEvent<{}>, tabIndex: number) =>
            setTabIndex(tabIndex)
          }
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab value={0} label="Details" />
          <Tab value={1} label="Chat" />
        </Tabs>
      </AppBar>
      <Grid container className="container">
        <Grid
          item
          xs={12}
          md={5}
          className="grid-column"
          style={{display: showTabs && tabIndex === 1 ? 'none' : ''}}
        >
          {' '}
          <Paper className="order-info-container" variant="outlined">
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">Order Details</Typography>
              </Box>
              <OrderDetailCard
                isLoading={isLoadingInvoice}
                invoice={invoice}
                user={user}
              />
            </Box>
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">Farm Details</Typography>
              </Box>
              <FarmDetailCard
                isLoading={isLoadingInvoice}
                farmer={invoice?.farmer}
              />
            </Box>
            <Box className="order-products-container-2">
              <Box className="header-container">
                <Typography variant="subtitle1">Line Items</Typography>
              </Box>
              <OrderProducts
                isLoading={isLoadingInvoice || isLoadingAllProducts}
                invoice={invoice}
                allInputProducts={activeProducts}
                onOrderUpdate={handleOrderUpdates}
                readonly={!canWriteOrder}
              />
            </Box>
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">Logistics</Typography>
              </Box>
              <OrderLogisticsCard
                isLoading={isLoadingInvoice}
                invoice={invoice}
              />
            </Box>
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">
                  Supporting Documents
                </Typography>
              </Box>
              <SupportingDocuments
                readonly={!canWriteDocs}
                loadSupportingDocuments={loadSupportingDocuments}
                updateSupportingDocument={updateSupportingDocument}
                removeSupportingDocument={removeSupportingDocument}
              />
            </Box>
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">Credit Note</Typography>
              </Box>
              <CreditNoteCard invoiceId={invoiceId} />
            </Box>
          </Paper>
        </Grid>
        <Grid
          item
          xs={12}
          md={7}
          className="grid-column"
          style={{display: showTabs && tabIndex === 0 ? 'none' : ''}}
        >
          {canReadChat && (
            <OrderChat
              isLoading={isLoadingMessages}
              isRefreshing={isRefreshingMessages}
              myProfilePicture={user.pictureUrl}
              invoice={invoice}
              messages={messages}
              onMessageSend={(text) => handleTextMessageSend(invoiceId, text)}
              readonly={!canWriteChat}
            />
          )}
        </Grid>
      </Grid>
      <CreatePurchaseOrderFromOrderDialog
        invoiceId={invoiceId}
        isOpen={showCreatePurchaseOrderConfirmation}
        onClose={() => setShowCreatePurchaseOrderConfirmation(false)}
      />
    </div>
  );
}

const CreatePurchaseOrderFromOrderDialog=(props: {
  invoiceId: number;
  isOpen: boolean;
  onClose: VoidFunction;
  // onConfirm: () => any;
})=> {
  const [isCreating, setIsCreating] = useState(false);
  const [expectedPaymentDate, setExpectedPaymentDate] = useState<Moment | null>(
    null,
  );

  const handleCreatePurchaseOrder = () => {
    setIsCreating(true);
    apiSavePurchaseOrder({
      invoiceId: props.invoiceId,
      expectedPaymentDate: expectedPaymentDate?.toDate(),
    })
      .then((purchaseOrder) => {
        reduxAddPurchaseOrder(purchaseOrder);
        return purchaseOrder;
      })
      .then(async (purchaseOrder) => {
        // transfer GPAY money on PO create
        // await new Promise((resolve) => setTimeout(resolve, 1000));
        // await apiGpayWalletTransfer(purchaseOrder.id);
        return purchaseOrder;
      })
      .then((purchaseOrder) => {
        setTimeout(
          () =>
            NavigationService.navigate('/purchase-orders/' + purchaseOrder?.id),
          500,
        );
      })
      .catch((error) => {
        alert('Error creating purchase order. Please try again later');
        console.error(error);
      })
      .finally(() => setIsCreating(false));
  };

  return (
    <Dialog
      className="quote-line-item-remove-confirmation-dialog positive-dialog"
      disableEscapeKeyDown
      open={props.isOpen}
      onClose={props.onClose}
    >
      <DialogTitle className="heading">Create Purchase Order</DialogTitle>
      <DialogContent className="body">
        Are you sure you want to create a purchase order?
      </DialogContent>
      <Box padding={2}>
        <MuiPickersUtilsProvider utils={MomentUtils}>
          <KeyboardDatePicker
            autoOk
            variant="inline"
            inputVariant="outlined"
            label="Expected Payment Date (Optional)"
            format="DD/MM/yyyy"
            value={expectedPaymentDate}
            onChange={setExpectedPaymentDate}
            fullWidth
          />
        </MuiPickersUtilsProvider>
      </Box>
      <DialogActions>
        <Button className="cancel-button" onClick={props.onClose}>
          Cancel
        </Button>
        <Button
          className="accept-button"
          onClick={handleCreatePurchaseOrder}
          disabled={isCreating}
        >
          {isCreating ? (
            <CircularProgress color={'primary'} size={24} thickness={6} />
          ) : (
            'Create'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
