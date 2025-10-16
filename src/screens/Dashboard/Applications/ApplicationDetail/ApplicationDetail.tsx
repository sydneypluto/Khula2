/* eslint-disable react/jsx-no-undef */
import React, {useEffect, useState} from 'react';
import {RouteComponentProps, Link} from 'react-router-dom';
import {Box, Typography, Breadcrumbs, Tabs, Tab} from '@material-ui/core';
import {Skeleton} from '@material-ui/lab';
import {connect, useSelector} from 'react-redux';
import {reduxSetSidePanelEditState} from 'appredux/actions';
import type {RootState} from 'appredux/reducers';

import SnapShotTab from './ApplicationTabs/SnapShotTab/SnapShotTab';
import CustomerProfileKycTab from './ApplicationTabs/CustomerProfileKycTab/CustomerProfileKycTab';
import FarmProfileTab from './ApplicationTabs/FarmProfileTab/FarmProfileTab';
import FinancialInformationTab from './ApplicationTabs/FinancialInformationTab';
import ProgramsTab from './ApplicationTabs/ProgramsTab/ProgramsTab';
import DocumentsTab from './ApplicationTabs/DocumentsTab/DocumentsTab';
import PreviousApplicationsTab from './ApplicationTabs/PreviousApplicationsTab/PreviousApplicationsTab';

import {BusinessPlanModal} from './ApplicationTabs/utils/BusinessPlanModal';
import {exportFdApplicationToExcel} from './ApplicationTabs/utils/exportFdApplicationToExcel';
import {exportBusinessPlanToDocx} from './ApplicationTabs/utils/exportBusinessPlanToDocx';

import {
  IFdApplicationType,
  ISupplierUserProfile,
  ITraderApplication,
  IAiBusinessPlan,
} from 'constants/interfaces';
import {
  apiGetFdApplication,
  apiGetUserTraderApplications,
  apiGenerateBusinessPlan,
} from 'constants/Api';

import './ApplicationDetail.scss';

/* ──────────────────────── types ─────────────────────── */
interface LocationState {
  origin?: string;
}
interface MatchParams {
  applicationId: string;
}
interface ApplicationDetailProps
  extends RouteComponentProps<MatchParams, any, LocationState> {
  user: ISupplierUserProfile;
}

/* ─────────────────────── component ───────────────────── */
function ApplicationDetail(props: ApplicationDetailProps) {
  const {applicationId} = props.match.params;
  const editState = useSelector(
    (state: RootState) => state.sidepanel?.editState,
  );

  /* ---------- App + KYC data ---------- */
  const [isLoading, setIsLoading] = useState(true);
  const [application, setApplication] = useState<IFdApplicationType>();
  const [traderApplication, setTraderApplication] =
    useState<ITraderApplication>();

  /* ---------- Business-plan modal state ---------- */
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [planLoading, setPlanLoading] = useState(false);
  const [planData, setPlanData] = useState<IAiBusinessPlan>(); // <-- populated after API call

  /* ---------- misc ui ---------- */
  const origin = props.location.state?.origin || 'applications';
  const [tabValue, setTabValue] = useState(0);
  const farmName = application?.farm?.name || 'Farm Name';

  /* ─────────── Fetch main application once ─────────── */
  useEffect(() => {
    setIsLoading(true);
    apiGetFdApplication(Number(applicationId))
      .then((app) => {
        setApplication(app || undefined);
        return app;
      })
      .then(async (app) => {
        if (!app) return;
        const list = await apiGetUserTraderApplications(
          app.applyingUser!.externalId,
        );
        const supplierApp = list.find((a) => a.tradeType === 'SUPPLIER');
        setTraderApplication(supplierApp);
      })
      .catch((err) => {
        alert(
          'Could not fetch applications at the moment. Please try again later',
        );
        console.error('Error fetching application', err);
      })
      .finally(() => setIsLoading(false));
  }, [applicationId]);

  // When a sidepanel save occurs, refetch the application to reflect latest data
  useEffect(() => {
    if (editState === 'saved') {
      (async () => {
        try {
          const refreshed = await apiGetFdApplication(Number(applicationId));
          setApplication(refreshed || undefined);
          // reset sidepanel edit flag back to idle after successful refresh
          reduxSetSidePanelEditState('idle');
        } catch (e) {
          console.error(
            'Failed to refresh application after sidepanel save',
            e,
          );
        }
      })();
    }
  }, [editState, applicationId]);

  /* ─────────── Excel download (existing) ─────────── */
  const handleDownload = async () => {
    try {
      const fdApp = await apiGetFdApplication(Number(applicationId));
      if (!fdApp) return alert('No data returned');

      let kycApp = traderApplication;
      if (!kycApp && fdApp.applyingUser?.externalId) {
        const list = await apiGetUserTraderApplications(
          fdApp.applyingUser.externalId,
        );
        kycApp = list.find((a) => a.tradeType === 'SUPPLIER');
      }
      exportFdApplicationToExcel(fdApp, kycApp);
    } catch (err) {
      console.error('Download failed:', err);
      alert('Could not generate Excel – see console for details.');
    }
  };

  /* ─────────── AI business-plan generation ─────────── */
  const handleGeneratePlan = async () => {
    if (!application?.id) return;
    setPlanLoading(true);
    setPlanModalOpen(true); // open modal (spinner visible)
    try {
      const data = await apiGenerateBusinessPlan(application.id);
      setPlanData(data); // fill modal once done
    } catch (e) {
      alert('Failed to generate business-plan, please retry.');
      console.error(e);
    } finally {
      setPlanLoading(false);
    }
  };

  /* ─────────── Word (.docx) download ─────────── */
  const handleDownloadPlan = () => {
    if (!planData) return;
    exportBusinessPlanToDocx(planData);
  };

  // Real-time refresh after edits in side panels (e.g., Assets)
  const handleApplicationRefresh = async () => {
    try {
      const refreshed = await apiGetFdApplication(Number(applicationId));
      setApplication(refreshed || undefined);
    } catch (e) {
      console.error('Failed to refresh application after update', e);
    }
  };

  /* ─────────────────────── render ───────────────────── */
  const handleTabChange = (_: React.ChangeEvent<{}>, newValue: number) =>
    setTabValue(newValue);

  return (
    <>
      {/* ────────────── PAGE CONTAINER ────────────── */}
      <Box className="application-detail-container">
        {/* Breadcrumbs */}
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

        {/* Main content */}
        {isLoading ? (
          <Skeleton variant="rect" width="100%" height={200} />
        ) : (
          <Box className="funding-app-wrapper">
            {/* Header */}
            <Box className="heading-row">
              <Typography variant="h5" className="page-heading">
                2025 Funding Application
              </Typography>
              <Typography variant="subtitle1" className="farm-subheading">
                {farmName}
              </Typography>
            </Box>

            {/* Tabs bar */}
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
                <Tab label="Programs" />
                <Tab label="Documents" />
                <Tab label="Previous Applications" />
              </Tabs>
            </Box>

            {/* Tabs content */}
            <Box className="tab-content">
              {tabValue === 0 && (
                <SnapShotTab
                  application={application}
                  traderApplication={traderApplication}
                  onDownload={handleDownload}
                  onGeneratePlan={handleGeneratePlan}
                />
              )}
              {tabValue === 1 && (
                <CustomerProfileKycTab traderApplication={traderApplication} />
              )}
              {tabValue === 2 && <FarmProfileTab application={application} />}
              {tabValue === 3 && (
                <FinancialInformationTab
                  application={application}
                  onAssetUpserted={handleApplicationRefresh}
                />
              )}
              {tabValue === 4 && (
                <ProgramsTab applicationId={application?.id} />
              )}
              {tabValue === 5 && <DocumentsTab application={application} />}
              {tabValue === 6 && <PreviousApplicationsTab />}
            </Box>
          </Box>
        )}
      </Box>

      {/* ────────────── BUSINESS-PLAN MODAL ────────────── */}
      <BusinessPlanModal
        open={planModalOpen}
        loading={planLoading}
        data={planData}
        onClose={() => setPlanModalOpen(false)}
        onDownload={handleDownloadPlan}
      />
    </>
  );
}

/* ───────────────── Redux wiring ───────────────── */
const mapStateToProps = (state: any) => ({
  user: state.user as ISupplierUserProfile,
});

export default connect(mapStateToProps)(ApplicationDetail);
