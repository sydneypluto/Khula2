import React, {useEffect, useState} from 'react';
import {RouteComponentProps, Link} from 'react-router-dom';
import {Box, Typography, Breadcrumbs, Tabs, Tab} from '@material-ui/core';
import {Skeleton} from '@material-ui/lab';
import {connect} from 'react-redux';

import {ISupplierUserProfile, IUser} from 'constants/interfaces';
import {apiGetUser} from 'constants/Api';

// Import each tab component
import SnapShotTab from './FunderApplicationTabs/SnapShotTab/SnapShotTab';
import CustomerProfileKycTab from './FunderApplicationTabs/CustomerProfileKycTab/CustomerProfileKycTab';
import FarmProfileTab from './FunderApplicationTabs/FarmProfileTab/FarmProfileTab';
import FinancialInformationTab from './FunderApplicationTabs/FinancialInformationTab/FinancialInformationTab';
import DocumentsTab from './FunderApplicationTabs/DocumentsTab/DocumentsTab';
import PreviousApplicationsTab from './FunderApplicationTabs/PreviousApplicationsTab/PreviousApplicationsTab';

import './FunderApplications.scss';

// 1) Define what your location state looks like.
interface LocationState {
  origin?: string;
}

// 2) Define the match params (URL params).
interface MatchParams {
  customerUserId: string;
}

// 3) Extend RouteComponentProps with your MatchParams and custom LocationState.
interface FundingApplicationsProps
  extends RouteComponentProps<MatchParams, any, LocationState> {
  user: ISupplierUserProfile;
}

function FundingApplications(props: FundingApplicationsProps) {
  const {customerUserId} = props.match.params;
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [customerData, setCustomerData] = useState<IUser | null>(null);

  // Safely read `origin` from location.state, default to "farmers" if not present.
  const origin = props.location.state?.origin || 'farmers';

  // Track which tab is selected
  const [tabValue, setTabValue] = useState<number>(0);

  useEffect(() => {
    setIsLoading(true);
    apiGetUser(customerUserId)
      .then((fetchedUser) => {
        setCustomerData(fetchedUser);
      })
      .catch((err) => {
        console.error('Error fetching user', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [customerUserId]);

  const farmName = customerData?.farmer?.farm?.name || 'Farm Name';

  // Handle tab change
  const handleTabChange = (event: React.ChangeEvent<{}>, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Box className="funder-applications-container">
      <Breadcrumbs
        aria-label="breadcrumb"
        className="breadcrumb-row"
        separator=" / "
      >
        {origin === 'applications' ? (
          <Link
            to="/applications"
            style={{textDecoration: 'none', color: '#267373'}}
          >
            Applications
          </Link>
        ) : (
          <Link
            to="/customers"
            style={{textDecoration: 'none', color: '#267373'}}
          >
            Farmers
          </Link>
        )}

        <Link
          to={
            origin === 'applications'
              ? `/applications/${customerUserId}`
              : `/customers/dashboard/${customerUserId}`
          }
          style={{textDecoration: 'none', color: '#267373'}}
        >
          {farmName}
        </Link>

        <Typography color="textPrimary" style={{fontWeight: 700}}>
          Funding applications
        </Typography>
      </Breadcrumbs>

      {isLoading ? (
        <Skeleton variant="rect" width="100%" height={200} />
      ) : (
        <Box className="funding-app-wrapper">
          <Box className="heading-row">
            <Typography variant="h5" className="page-heading">
              2025 Funding Application
            </Typography>
            <Typography variant="subtitle1" className="farm-subheading">
              {farmName}
            </Typography>
          </Box>

          <Box className="tabs-section">
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              className="funder-tabs"
            >
              <Tab label="Snapshot" />
              <Tab label="Customer Profile (KYC)" />
              <Tab label="Farm Profile" />
              <Tab label="Financial Information" />
              <Tab label="Documents" />
              <Tab label="Previous Applications" />
            </Tabs>
          </Box>

          <Box className="tab-content">
            {tabValue === 0 && <SnapShotTab />}
            {tabValue === 1 && <CustomerProfileKycTab />}
            {tabValue === 2 && <FarmProfileTab />}
            {tabValue === 3 && <FinancialInformationTab />}
            {tabValue === 4 && <DocumentsTab />}
            {tabValue === 5 && <PreviousApplicationsTab />}
          </Box>
        </Box>
      )}
    </Box>
  );
}

const mapStateToProps = (state: any) => ({
  user: state.user as ISupplierUserProfile,
});

// 4) Wrap with connect as you had before.
export default connect(mapStateToProps)(FundingApplications);
