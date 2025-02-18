import {
  IFarmInputQuote,
  IFarmInputQuoteLineItem,
  IQuoteMessage,
  ISupplierUserProfile,
  ISupportingDocumentInput,
} from 'constants/interfaces';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import GetAppIcon from '@material-ui/icons/GetApp';
import DeleteIcon from '@material-ui/icons/Delete';
import LibraryAddIcon from '@material-ui/icons/LibraryAdd';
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
  Snackbar,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from '@material-ui/core';
import React, {useCallback, useEffect, useState} from 'react';
import {
  apiADDQUOTELINEITEM,
  apiCheckoutQuote,
  apiDeleteQuote,
  apiDELETEQUOTELINEITEM,
  apiDeleteQuoteSupportingDocument,
  apiDownloadQuote,
  apiGetDepotOrder,
  apiGetDepotQuote,
  apiGetInputProducts,
  apiGETQUOTEMESSAGES,
  apiGetQuoteSupportingDocuments,
  apiSaveQuoteSupportingDocument,
  apiSENDQUOTETEXTMESSAGE,
  apiSUBMITQUOTE,
  apiUPDATEQUOTELINEITEM,
} from 'constants/Api';
import {FarmDetailCard} from 'screens/Dashboard/Orders/FarmerDetailCard/FarmDetailCard';
import {Route} from 'react-router-dom';
import {QuoteDetailCard} from 'screens/Dashboard/Quotes/QuoteDetailCard/QuoteDetailCard';
import {QuoteChat} from 'screens/Dashboard/Quotes/QuoteChat/QuoteChat';
import {QuoteProductInfo} from 'screens/Dashboard/Quotes/QuoteProducts/QuoteProducts';
import {NavigationService} from 'services/index';
import LocalShippingIcon from '@material-ui/icons/LocalShipping';
import {
  reduxAddInvoice,
  reduxRemoveQuote,
  reduxSetProducts,
  reduxUpdateQuote,
} from 'appredux/actions';
import {ProductState} from 'appredux/reducers/reducer-products';
import moment from 'moment';
import {useSocketEvents} from 'appsockets/SocketEventProvider';
import {PermissionsService} from 'services/PermissionsService';
import {IlogisticsTypeId, ESupplierUserPermissions} from 'constants/index';
import {SupportingDocuments} from 'components/SupportingDocuments/SupportingDocuments';
import {Breakpoint} from '@material-ui/core/styles/createBreakpoints';
import {CreateOrderFromQuoteDialog} from 'screens/Dashboard/Quotes/QuoteDetail/CreateOrderFromQuoteDialog';

export const QuoteDetail=(props: {
  user: ISupplierUserProfile;
  quoteId: number;
  productState: ProductState;
  width: Breakpoint;
})=> {
  const {user, quoteId} = props;

  const [tabIndex, setTabIndex] = useState(0);
  const showTabs = props.width === 'xs' || props.width === 'sm';

  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [quote, setQuote] = useState<IFarmInputQuote>();
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [isRefreshingMessages, setIsRefreshingMessages] = useState(false);
  const [messages, setMessages] = useState<IQuoteMessage[]>([]);
  const [isLoadingAllProducts, setIsLoadingAllProducts] = useState(false);

  const [lineItemsToUpdate, setLineItemsToUpdate] = useState<
    IFarmInputQuoteLineItem[]
  >([]);
  const [lineItemsToAdd, setLineItemsToAdd] = useState<
    IFarmInputQuoteLineItem[]
  >([]);
  const [lineItemsToRemove, setLineItemsToRemove] = useState<number[]>([]);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState<boolean>(false);
  const [
    showSubmittedQuoteSnackbar,
    setShowSubmittedQuoteSnackbar,
  ] = useState<boolean>(false);
  const [isDownloadingQuote, setIsDownloadingQuote] = useState<boolean>(false);
  const [
    showCreateOrderConfirmation,
    setShowCreateOrderConfirmation,
  ] = useState<boolean>(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState<boolean>(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState<boolean>(
    false,
  );
  const {newQuoteMessage} = useSocketEvents();

  const loadQuote = useCallback(
    (quoteId: number) => {
      setIsLoadingQuote(true);
      apiGetDepotQuote(quoteId)
        .then((quote) => {
          setQuote(quote);
          reduxUpdateQuote(quote);
        })
        .catch((error) => {
          alert('Error loading quote. Please try again later');
          console.error(error);
        })
        .then(() => setIsLoadingQuote(false));
    },
    [quoteId],
  );

  useEffect(() => {
    loadQuote(quoteId);
  }, [quoteId, loadQuote]);

  const loadMessages = useCallback((quoteId: number) => {
    setIsLoadingMessages(true);
    apiGETQUOTEMESSAGES(quoteId)
      .then(setMessages)
      .catch((error) => {
        alert('Error loading messages. Please try again later');
        console.error(error);
      })
      .then(() => setIsLoadingMessages(false));
  }, []);

  const refreshMessages = (quoteId: number) => {
    setIsRefreshingMessages(true);
    apiGETQUOTEMESSAGES(quoteId)
      .then(setMessages)
      .catch((error) => {
        alert('Error loading messages. Please try again later');
        console.error(error);
      })
      .then(() => setIsRefreshingMessages(false));
  };

  // load on mount
  useEffect(() => {
    loadMessages(quoteId);
  }, [quoteId, loadMessages]);

  useEffect(() => {
    if (newQuoteMessage?.quote.id == quoteId) {
      refreshMessages(quoteId);
    }
  }, [newQuoteMessage]);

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

  const handleQuoteSubmit = (quoteId: number) => {
    const addPromises = lineItemsToAdd.map((lineItemToAdd) =>
      handleAddLineItem(quoteId, lineItemToAdd),
    );
    const updatePromises = lineItemsToUpdate.map((lineItemToUpdate) =>
      handleUpdateLineItem(lineItemToUpdate),
    );
    const removePromises = lineItemsToRemove.map((lineItemToRemove) =>
      handleRemoveLineItem(lineItemToRemove),
    );
    const allPromises: Promise<any>[] = [
      ...addPromises,
      ...updatePromises,
      ...removePromises,
    ];
    setIsSubmittingQuote(true);
    return Promise.all(allPromises)
      .catch((failedToUpdateQuote) => {
        console.error(failedToUpdateQuote);
        throw failedToUpdateQuote;
      })
      .then(() => apiSUBMITQUOTE(quoteId))
      .catch((failedToSubmitQuote) => {
        console.error('Failed to submit quote: ', failedToSubmitQuote);
        throw failedToSubmitQuote;
      })
      .then(() => setShowSubmittedQuoteSnackbar(true))
      .then(() => loadQuote(quoteId))
      .catch((err) => {
        console.error('handleQuoteSubmit err: ', err);
        alert('Error submitting quote. Please try again later');
      })
      .then(() => setTimeout(() => setIsSubmittingQuote(false), 500));
  };

  const handleAddLineItem = (
    quoteId: number,
    lineItemToAdd: IFarmInputQuoteLineItem,
  ) => {
    return apiADDQUOTELINEITEM(quoteId, lineItemToAdd)
      .then(() => true)
      .catch((failedToAddLineItem) => {
        console.error(
          'Failed to add line item',
          {lineItemToAdd},
          failedToAddLineItem,
        );
        throw failedToAddLineItem;
      });
  };

  const handleUpdateLineItem = (lineItemToUpdate: IFarmInputQuoteLineItem) => {
    return apiUPDATEQUOTELINEITEM(lineItemToUpdate)
      .then(() => true)
      .catch((failedToUpdateLineItem) => {
        console.error(
          'Failed to update line item',
          {lineItemToUpdate},
          failedToUpdateLineItem,
        );
        throw failedToUpdateLineItem;
      });
  };

  const handleRemoveLineItem = (lineItemToRemove: number) => {
    return apiDELETEQUOTELINEITEM(lineItemToRemove)
      .then(() => true)
      .catch((failedToRemoveLineItem) => {
        console.error(
          'Failed to remove line item: ',
          lineItemToRemove,
          failedToRemoveLineItem,
        );
        throw failedToRemoveLineItem;
      });
  };

  const handleMessageSend = (quoteId: number, text: string) => {
    return apiSENDQUOTETEXTMESSAGE(quoteId, text)
      .then((response) => {
        if (response) refreshMessages(quoteId);
        else throw new Error('Error sending message');
      })
      .catch((error) => {
        alert('Error sending message');
        console.error(error);
        throw error;
      });
  };

  const handleDownload = () => {
    setIsDownloadingQuote(true);
    apiDownloadQuote(quoteId)
      .then((url) => createCacheAvoidingUrl(url)) // todo pdf cache should be fixed on BE for all apps
      .then((url) => {
        const newWindow = window.open(url, '_blank');
        if (newWindow) newWindow.opener = null;
      })
      .catch((err) => {
        alert('Failed to download quote. Please try again later');
        console.error('Failed to download quote', err);
      })
      .then(() => setIsDownloadingQuote(false));
  };

  const createCacheAvoidingUrl=(url: string)=> {
    const searchParamToAvoidCache = `date=${new Date().getTime()}`;
    const appendChar = url.includes('?') ? '&' : '?';
    return `${url}${appendChar}${searchParamToAvoidCache}`;
  }

  const handleCopyQuote = () => {
    NavigationService.navigate('/create-quote?quote=' + quoteId);
  };

  const handleCreateOrder = (
    isVatExempt: boolean,
    logisticsTypeId: IlogisticsTypeId,
    logisticsCost: number,
  ) => {
    setShowCreateOrderConfirmation(false);
    setIsCreatingOrder(true);
    return apiCheckoutQuote(
      props.user,
      quote!,
      logisticsTypeId,
      isVatExempt,
      logisticsCost,
    )
      .then((response) => apiGetDepotOrder(response.invoiceId))
      .then((invoice) => reduxAddInvoice(invoice))
      .catch((err) => {
        alert('Failed to create order. Please try again later');
        console.error('Failed to create order from quote', err);
        throw err;
      })
      .finally(() => setIsCreatingOrder(false));
  };

  const handleDelete = () => {
    setShowDeleteConfirmation(false);
    return apiDeleteQuote(quoteId)
      .then(() => reduxRemoveQuote(quoteId.toString()))
      .catch((err) => {
        alert('Failed to delete quote. Please try again later');
        console.error('Failed to delete quote', err);
        throw err;
      });
  };

  const loadSupportingDocuments = useCallback(() => {
    return apiGetQuoteSupportingDocuments(quoteId);
  }, [quoteId]);
  const updateSupportingDocument = useCallback(
    (document: ISupportingDocumentInput) => {
      return apiSaveQuoteSupportingDocument({quoteId, ...document}).then(
        () => undefined,
      );
    },
    [quoteId],
  );
  const removeSupportingDocument = useCallback(
    (documentId: string | number) => {
      return apiDeleteQuoteSupportingDocument(documentId).then(() => undefined);
    },
    [],
  );

  const activeProducts = props.productState.products.filter(
    (product) => product.isActive,
  );

  const permissions = new PermissionsService(props.user);
  const canWriteQuote = permissions.hasPermission(
    ESupplierUserPermissions.QUOTE_WRITE,
  );
  const canWriteOrder = permissions.hasPermission(
    ESupplierUserPermissions.ORDER_WRITE,
  );
  const canReadChat = permissions.hasPermission(
    ESupplierUserPermissions.QUOTE_CHAT_READ,
  );
  const canWriteChat = permissions.hasPermission(
    ESupplierUserPermissions.QUOTE_CHAT_WRITE,
  );
  const canWriteDocs = permissions.hasPermission(
    ESupplierUserPermissions.QUOTE_MANAGE_DOCUMENTS,
  );

  return (
    <div className="order-detail">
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
                    : history.replace('/quotes')
                }
                aria-label="close"
              >
                <CloseIcon />
              </IconButton>
            )}
          />
          <Typography variant="h6" className="title">
            Quote {quote?.quoteNumber}
          </Typography>
          <Tooltip title="Download" aria-label="download">
            <IconButton
              edge="start"
              color="inherit"
              onClick={!isDownloadingQuote ? handleDownload : () => null}
              aria-label="download"
            >
              {isDownloadingQuote ? (
                <CircularProgress color={'inherit'} size={20} thickness={6} />
              ) : (
                <GetAppIcon />
              )}
            </IconButton>
          </Tooltip>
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
            {canWriteOrder && (
              <Tooltip
                title="Create Order From Quote"
                aria-label="create order from quote"
              >
                <IconButton
                  edge="start"
                  color="inherit"
                  onClick={() => {
                    if (!quote || isCreatingOrder) return;
                    setShowCreateOrderConfirmation(true);
                  }}
                  aria-label="create order from quote"
                  style={{marginLeft: 4}}
                >
                  {isCreatingOrder ? (
                    <CircularProgress
                      color={'inherit'}
                      size={20}
                      thickness={6}
                    />
                  ) : (
                    <LocalShippingIcon />
                  )}
                </IconButton>
              </Tooltip>
            )}
            {canWriteQuote && (
              <Tooltip title="Delete" aria-label="delete">
                <IconButton
                  edge="start"
                  color="inherit"
                  onClick={() => setShowDeleteConfirmation(true)}
                  aria-label="delete"
                  style={{marginLeft: 4}}
                >
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            )}
          </Hidden>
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
          md={7}
          className="grid-column"
          style={{display: showTabs && tabIndex === 1 ? 'none' : ''}}
        >
          <Paper className="order-info-container" variant="outlined">
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">Quote Details</Typography>
              </Box>
              <QuoteDetailCard
                isLoading={isLoadingQuote}
                quote={quote}
                user={user}
              />
            </Box>
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">Farm Details</Typography>
              </Box>
              <FarmDetailCard
                isLoading={isLoadingQuote}
                farmer={quote?.farmer}
              />
            </Box>
            <Box className="order-products-container-2">
              <Box className="header-container">
                <Typography variant="subtitle1">Line Items</Typography>
              </Box>
              <QuoteProductInfo
                isLoading={isLoadingAllProducts}
                quote={quote}
                allInputProducts={activeProducts}
                onLineItemAdd={(newLineItem) => {
                  setLineItemsToAdd([...lineItemsToAdd, newLineItem]);
                }}
                onLineItemUpdate={(updatedLineItem) => {
                  setLineItemsToUpdate([...lineItemsToUpdate, updatedLineItem]);
                }}
                onLineItemRemove={(lineItemId) => {
                  setLineItemsToRemove([...lineItemsToRemove, lineItemId]);
                }}
                onSubmitQuote={() => handleQuoteSubmit(quoteId)}
                isSubmittingQuote={isSubmittingQuote}
                readonly={!canWriteQuote}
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
          </Paper>
        </Grid>
        <Grid
          item
          xs={12}
          md={5}
          className="grid-column"
          style={{display: showTabs && tabIndex === 0 ? 'none' : ''}}
        >
          {canReadChat && (
            <QuoteChat
              isLoading={isLoadingMessages}
              isRefreshing={isRefreshingMessages}
              myProfilePicture={user.pictureUrl}
              quote={quote}
              messages={messages}
              onMessageSend={(text) => handleMessageSend(quoteId, text)}
              readonly={!canWriteChat}
            />
          )}
        </Grid>
      </Grid>
      <Snackbar
        anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
        open={showSubmittedQuoteSnackbar}
        onClose={() => setShowSubmittedQuoteSnackbar(false)}
        autoHideDuration={3000}
        message="Quote submitted"
      />
      <Route>
        <CreateOrderFromQuoteDialog
          isOpen={showCreateOrderConfirmation}
          quote={quote}
          onClose={() => setShowCreateOrderConfirmation(false)}
          onConfirm={(isVatExempt, logisticsTypeId, logisticsCost) =>
            handleCreateOrder(
              isVatExempt,
              logisticsTypeId,
              logisticsCost,
            ).then(() => NavigationService.navigate('/orders'))
          }
        />
        <DeleteQuoteConfirmationDialog
          isOpen={showDeleteConfirmation}
          onClose={() => setShowDeleteConfirmation(false)}
          onConfirm={() =>
            handleDelete().then(() => NavigationService.goBack())
          }
        />
      </Route>
    </div>
  );
}

const DeleteQuoteConfirmationDialog=(props: {
  isOpen: boolean;
  onClose: () => any;
  onConfirm: () => any;
})=> {
  return (
    <Dialog
      className="quote-line-item-remove-confirmation-dialog"
      disableEscapeKeyDown
      open={props.isOpen}
      onClose={props.onClose}
    >
      <DialogTitle className="heading">Delete quote</DialogTitle>
      <DialogContent className="body">
        Are you sure you want to delete the quote? You will not be able to undo.
      </DialogContent>
      <DialogActions>
        <Button className="cancel-button" onClick={props.onClose}>
          Cancel
        </Button>
        <Button className="accept-button" onClick={props.onConfirm}>
          Remove
        </Button>
      </DialogActions>
    </Dialog>
  );
}
