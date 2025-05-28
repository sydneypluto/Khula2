import React, {useEffect, useState} from 'react';
import {RouteComponentProps, Link} from 'react-router-dom';
import {Box, Typography, Breadcrumbs, Tabs, Tab} from '@material-ui/core';
import {Skeleton} from '@material-ui/lab';
import {connect} from 'react-redux';

import {
  IFdApplicationType,
  ISupplierUserProfile,
  ITraderApplication,
} from 'constants/interfaces';
import {apiGetFdApplication, apiGetUserTraderApplications} from 'constants/Api';

import './ApplicationDetail.scss';
import PreviousApplicationsTab from './ApplicationTabs/PreviousApplicationsTab/PreviousApplicationsTab';
import CustomerProfileKycTab from './ApplicationTabs/CustomerProfileKycTab/CustomerProfileKycTab';
import FinancialInformationTab from './ApplicationTabs/FinancialInformationTab/FinancialInformationTab';
import DocumentsTab from './ApplicationTabs/DocumentsTab/DocumentsTab';
import SnapShotTab from './ApplicationTabs/SnapShotTab/SnapShotTab';
// eslint-disable-next-line max-len
import FarmProfileTab from 'screens/Dashboard/Applications/ApplicationDetail/ApplicationTabs/FarmProfileTab/FarmProfileTab';
import {exportFdApplicationToExcel} from './ApplicationTabs/utils/exportFdApplicationToExcel';

interface LocationState {
  origin?: string;
}

// 2) Define the match params (URL params).
interface MatchParams {
  applicationId: string;
}

// 3) Extend RouteComponentProps with your MatchParams and custom LocationState.
interface ApplicationDetailProps
  extends RouteComponentProps<MatchParams, any, LocationState> {
  user: ISupplierUserProfile;
}

function ApplicationDetail(props: ApplicationDetailProps) {
  const {applicationId} = props.match.params;
  const [isLoading, setIsLoading] = useState(true);
  const [application, setApplication] = useState<
    IFdApplicationType | undefined
  >(undefined);
  const [traderApplication, setTraderApplication] =
    useState<ITraderApplication>();

  const origin = props.location.state?.origin || 'applications';

  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    setIsLoading(true);
    apiGetFdApplication(parseInt(applicationId))
      .then((application) => {
        setApplication(application || undefined);
        return application;
      })
      .then(async (application) => {
        if (!application) return;
        const applications = await apiGetUserTraderApplications(
          application.applyingUser!.externalId,
        );
        const supplierApplication = applications.find(
          (application) => application.tradeType === 'SUPPLIER',
        );
        setTraderApplication(supplierApplication);
      })
      .catch((err) => {
        alert(
          'Could not fetch applications at the moment. Please try again later',
        );
        console.error('Error fetching application', err);
      })
      .finally(() => setIsLoading(false));
  }, [applicationId]);

  /* ---------- handler for “Download to Excel” ---------- */
  const handleDownload = async () => {
    try {
      /* always re-fetch the FD application to ensure freshest data */
      const fdApp = await apiGetFdApplication(parseInt(applicationId));
      if (!fdApp) return alert('No data returned');

      /* use the traderApplication we already have; fall back to a quick fetch if still undefined */
      let kycApp = traderApplication;
      if (!kycApp && fdApp.applyingUser?.externalId) {
        const list = await apiGetUserTraderApplications(
          fdApp.applyingUser.externalId,
        );
        kycApp = list.find((a) => a.tradeType === 'SUPPLIER');
      }

      /* new exporter signature: (fundingApp, traderApp?) */
      exportFdApplicationToExcel(fdApp, kycApp);
    } catch (err) {
      console.error('Download failed:', err);
      alert('Could not generate Excel – see console for details.');
    }
  };
  /* ----------------------------------------------------- */

  const farmName = application?.farm?.name || 'Farm Name';

  // Handle tab change
  const handleTabChange = (event: React.ChangeEvent<{}>, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Box className="application-detail-container">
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

        <Typography color="textPrimary" style={{fontWeight: 700}}>
          {application?.id}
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
            {tabValue === 0 && (
              <SnapShotTab
                application={application}
                onDownload={handleDownload} /* ⬅️ Pass the callback */
              />
            )}
            {tabValue === 1 && (
              <CustomerProfileKycTab traderApplication={traderApplication} />
            )}
            {tabValue === 2 && <FarmProfileTab application={application} />}
            {tabValue === 3 && (
              <FinancialInformationTab application={application} />
            )}
            {tabValue === 4 && <DocumentsTab application={application} />}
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
export default connect(mapStateToProps)(ApplicationDetail);
