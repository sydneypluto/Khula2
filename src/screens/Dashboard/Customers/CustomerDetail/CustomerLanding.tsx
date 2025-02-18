import {ISupplierUserProfile, IUser} from 'constants/interfaces';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import {Box, Grid, Paper, Tab, Tabs, Typography} from '@material-ui/core';
import React, {useCallback, useEffect, useState} from 'react';
import {FarmDetailCard} from 'screens/Dashboard/Orders/FarmerDetailCard/FarmDetailCard';
import {Route} from 'react-router-dom';
import {Breakpoint} from '@material-ui/core/styles/createBreakpoints';
import {apiGetUser} from 'constants/Api';
import {CustomerFinancials} from './CustomerFinancials';
import { ProgramCreate } from 'screens/Dashboard/Programs/ProgramCreate/ProgramCreate';
import { CreateProgramState } from 'appredux/reducers/reducer-create-program';
import { ProductState } from 'appredux/reducers/reducer-products';
import { CustomerDetail } from './CustomerDetail';

export function CustomerLanding(props: {
  user: ISupplierUserProfile;
  customerUserId: string;
  width: Breakpoint;
  productState: ProductState;
  createProgramState: CreateProgramState;
}) {
  const {customerUserId} = props;
  const [activeTab, setActiveTab] = useState('snapshot');

  const [tabIndex, _] = useState(0);
  const showTabs = props.width === 'xs' || props.width === 'sm';

  const [loadingCustomer,setIsLoadingCustomer] = useState<boolean>(false);
  const [customer, setCustomer] = useState<IUser>();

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

  const tabsDisplay = [
    {name: 'Snapshot', key: 'snapshot'},
    {name: 'Customer Profile', key: 'customer-profile'},
    {name: 'Farm Profile', key: 'farm-profile'},
    {name: 'Financial Information', key: 'financial-info'},
    {name: 'Chat', key: 'chat'},
    {name: 'Programs', key: 'programs'},
  ];
  console.log(loadingCustomer);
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

      <Grid container className="container">
        <Paper className="order-info-container" variant="outlined">
          <Grid
            item
            xs={12}
            md={12}
            className="grid-column"
            style={{display: showTabs && tabIndex === 0 ? 'none' : ''}}
          >
            <div className="p-4">
              {/* Tabs */}
              <div className="flex border-b">
                {tabsDisplay.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-4 py-2 text-gray-700 ${
                      activeTab === tab.key
                        ? 'border-b-2 border-green-500 font-semibold'
                        : ''
                    }`}
                  >
                    {tab.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 p-4 border rounded-lg">
              {activeTab === 'financial-info' && <CustomerFinancials {...props} />}
              {activeTab === 'programs' && <ProgramCreate {...props
              } />}
               {activeTab === 'chat' && <CustomerDetail {...props
              } />}
            </div>
          </Grid>
        </Paper>
      </Grid>
    </div>
  );
}
