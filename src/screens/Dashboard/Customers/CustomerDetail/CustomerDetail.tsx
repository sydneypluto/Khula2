import {
  ICompletedSupportForm,
  ISupplierUserProfile,
  ISupportMessage,
  IUser,
} from 'constants/interfaces';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import {Box, Grid, Paper, Tab, Tabs, Typography} from '@material-ui/core';
import React, {useCallback, useEffect, useState} from 'react';
import {
  apiGetSupportForms,
  apiGetSupportMessages,
  apiGetUser,
  apiSendSupportMessage,
  apiUploadFile,
} from 'constants/Api';
import {FarmDetailCard} from 'screens/Dashboard/Orders/FarmerDetailCard/FarmDetailCard';
import {Route} from 'react-router-dom';
import {CustomerChat} from 'screens/Dashboard/Customers/CustomerDetail/CustomerChat';
import {CustomerFormsCard} from 'screens/Dashboard/Customers/CustomerFormsCard/CustomerFormsCard';
import {useSocketEvents} from 'appsockets/SocketEventProvider';
import {PermissionsService} from 'services/PermissionsService';
import {SupplierUserPermissions} from 'constants/index';
import {Breakpoint} from '@material-ui/core/styles/createBreakpoints';

export function CustomerDetail(props: {
  myUser: ISupplierUserProfile;
  customerUserId: string;
  width: Breakpoint;
}) {
  const {myUser, customerUserId} = props;

  const [tabIndex, setTabIndex] = useState(0);
  const showTabs = props.width === 'xs' || props.width === 'sm';

  const [isLoadingCustomer, setIsLoadingCustomer] = useState<boolean>(false);
  const [customer, setCustomer] = useState<IUser>();
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  // eslint-disable-next-line no-unused-vars
  const [isRefreshingMessages, setIsRefreshingMessages] = useState<boolean>(
    false,
  );
  const [messages, setMessages] = useState<ISupportMessage[]>([]);
  const [isLoadingForms, setIsLoadingForms] = useState<boolean>(false);
  const [forms, setForms] = useState<ICompletedSupportForm[]>([]);
  const {newCustomerMessage} = useSocketEvents();

  const customerFullName = customer?.farmer
    ? customer.farmer.name + ' ' + customer.farmer.surname
    : customer
    ? customer.name + ' ' + customer.surname
    : '';

  const loadCustomer = useCallback((customerUserId: string) => {
    setIsLoadingCustomer(true);
    apiGetUser(customerUserId)
      .then(setCustomer)
      .catch((error) => {
        alert('Error loading customer. Please try again later');
        console.error(error);
      })
      .then(() => setIsLoadingCustomer(false));
  }, []);

  useEffect(() => {
    loadCustomer(customerUserId);
  }, [customerUserId, loadCustomer]);

  const loadMessages = useCallback(
    (customerUserId: string) => {
      setIsLoadingMessages(true);
      getMessages();
    },
    [myUser],
  );

  const refreshMessages = (customerUserId: string) => {
    setIsRefreshingMessages(true);
    getMessages();
  };

  const getMessages = () => {
    apiGetSupportMessages(myUser.userId, customerUserId)
      .then(setMessages)
      .catch((error) => {
        alert('Error loading messages. Please try again later');
        console.error(error);
      })
      .then(() => {
        setIsLoadingMessages(false);
        setIsRefreshingMessages(false);
      });
  };

  const handleTextMessageSend = (customerUserId: string, text: string) => {
    apiSendSupportMessage(customerUserId, text, 'TEXT')
      .then((response) => {
        if (response.success) refreshMessages(customerUserId);
        else throw new Error(response.message);
      })
      .catch((error) => {
        alert('Error sending message');
        console.error(error);
      });
  };

  const handleImageMessageSend = (customerUserId: string, image: File) => {
    const fileExtension = image.name.split('.').pop()?.substr(0, 4);
    const fileKey = `${new Date().getTime()}_${
      myUser.userId
    }_customer_chat.${fileExtension}`;
    setIsRefreshingMessages(true);
    apiUploadFile(image, fileKey)
      .then((imageUrl) =>
        apiSendSupportMessage(customerUserId, imageUrl, 'IMAGE'),
      )
      .then((response) => {
        if (response.success) refreshMessages(customerUserId);
        else throw new Error(response.message);
      })
      .catch((error) => {
        alert('Error sending message');
        console.error(error);
      })
      .finally(() => setIsRefreshingMessages(false));
  };

  // load on mount
  useEffect(() => {
    loadMessages(customerUserId);
  }, [customerUserId, loadMessages]);

  const loadForms = useCallback((farmerId: string) => {
    setIsLoadingForms(true);
    apiGetSupportForms(farmerId)
      .then(setForms)
      .catch((error) => {
        alert('Error loading forms. Please try again later');
        console.error(error);
      })
      .then(() => setIsLoadingForms(false));
  }, []);

  useEffect(() => {
    if (!customer || !customer.farmer?.id) return;
    loadForms(customer.farmer.id.toString());
  }, [customer, loadForms]);

  useEffect(() => {
    if (newCustomerMessage?.sender.id == customerUserId) {
      refreshMessages(customerUserId);
    }
  }, [newCustomerMessage]);

  const permissions = new PermissionsService(props.myUser);
  const canReadChat = permissions.hasPermission(
    SupplierUserPermissions.CUSTOMER_CHAT_READ,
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
                    : history.replace('/customers')
                }
                aria-label="close"
              >
                <CloseIcon />
              </IconButton>
            )}
          />
          <Typography variant="h6" className="title">
            {customerFullName}
          </Typography>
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
          <Paper className="order-info-container" variant="outlined">
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">Farm Details</Typography>
              </Box>
              <FarmDetailCard
                isLoading={isLoadingCustomer}
                farmer={customer?.farmer}
              />
            </Box>
            <Box className="farm-details-container">
              <Box className="header-container">
                <Typography variant="subtitle1">Completed forms</Typography>
              </Box>
              <CustomerFormsCard
                customerUserId={customerUserId}
                isLoading={isLoadingForms}
                forms={forms}
              />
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
            <CustomerChat
              isLoading={isLoadingMessages}
              isRefreshing={isRefreshingMessages}
              myUser={myUser}
              customer={customer}
              messages={messages}
              onMessageSend={(text) =>
                handleTextMessageSend(customerUserId, text)
              }
              onImageSend={(image) =>
                handleImageMessageSend(customerUserId, image)
              }
            />
          )}
        </Grid>
      </Grid>
    </div>
  );
}
