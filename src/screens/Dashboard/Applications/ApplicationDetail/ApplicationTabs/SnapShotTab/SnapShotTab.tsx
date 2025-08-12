/* eslint-disable react/jsx-no-undef */
import React, {useEffect, useMemo, useState} from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Typography,
  Tooltip as MuiTooltip,
  Select,
  MenuItem,
} from '@material-ui/core';
import ArrowDropDownIcon from '@material-ui/icons/ArrowDropDown';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faFlask,
  faLeaf,
  faPiggyBank,
  faSeedling,
  faDownload,
} from '@fortawesome/pro-regular-svg-icons';
import EditIcon from '@material-ui/icons/Edit';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './SnapShotTab.scss';
import {IFdApplicationType, ITraderApplication} from 'constants/interfaces';
import {EApplicationStateType} from 'constants/index';
import {
  _NumberWithSpaces,
  _TotalFundingAsk,
  ESidePanelView,
} from 'constants/index';

import {
  getProductionPlanRevenue,
  getTotalOperatingCosts,
  getTotalProductionCosts,
} from '../FinancialInformationTab/utils/financialCalculations';

import {reduxToggleSidePanel} from 'appredux/actions';
import {
  FinancialHistorySidePanelData,
  ProductionPlanAndHistorySidePanelData,
} from 'screens/Dashboard/utils/SidePanel/SidePanel';
import {
  apiUpdateFdApplicationState,
  apiRunItcTraderApplication,
  apiPerformCompanyCreditCheck,
} from 'constants/Api';

/* ───────────────────────── status helpers ───────────────────────── */

const STATUS_META: Record<
  EApplicationStateType,
  {label: string; colour: string}
> = {
  IN_PROGRESS: {label: 'In Progress', colour: '#1976D2'},
  PENDING_REVIEW: {label: 'Pending Review', colour: '#1976D2'},
  IN_REVIEW: {label: 'In Review', colour: '#1976D2'},
  SUBMITTED_TO_CREDIT: {label: 'Submitted to Credit', colour: '#F57C00'},
  PENDING_SIGNATURES: {label: 'Pending Signatures', colour: '#F57C00'},
  CONDITION_PRECEDENT: {label: 'Conditions Precedent', colour: '#F57C00'},
  TERM_SHEET_SIGNATURE: {label: 'Term-Sheet Signature', colour: '#F57C00'},
  PENDING_PAYOUT: {label: 'Pending Payout', colour: '#388E3C'},
  FINAL_STAGE: {label: 'Finalised', colour: '#388E3C'},
  DECLINED: {label: 'Declined', colour: '#D32F2F'},
};

const SmallArrow = (props: any) => (
  <ArrowDropDownIcon {...props} style={{fontSize: 18}} />
);

const StatusDropdown: React.FC<{
  value: EApplicationStateType;
  onChange: (s: EApplicationStateType) => Promise<void>;
}> = ({value, onChange}) => {
  const [saving, setSaving] = useState(false);
  const meta = STATUS_META[value];

  const handleChange = async (e: React.ChangeEvent<{value: unknown}>) => {
    const s = e.target.value as EApplicationStateType;
    if (s === value) return;
    setSaving(true);
    await onChange(s);
    setSaving(false);
  };

  return (
    <Box position="relative" display="inline-block">
      <Select
        value={value}
        onChange={handleChange}
        variant="outlined"
        IconComponent={SmallArrow}
        disabled={saving}
        MenuProps={{anchorOrigin: {vertical: 'bottom', horizontal: 'center'}}}
        style={{
          background: meta.colour,
          color: '#fff',
          borderRadius: 12,
          fontSize: 11,
          fontWeight: 600,
          height: 26,
          lineHeight: '22px',
          padding: '0 24px 0 8px',
          minWidth: 130,
        }}
      >
        {Object.values(EApplicationStateType).map((st) => (
          <MenuItem key={st} value={st} style={{fontSize: 12}}>
            {STATUS_META[st].label}
          </MenuItem>
        ))}
      </Select>
      {saving && (
        <CircularProgress
          size={14}
          thickness={5}
          style={{position: 'absolute', top: 6, right: 6, color: '#fff'}}
        />
      )}
    </Box>
  );
};

/* ───────────────────────── financial helpers ───────────────────────── */

interface FinancialRow {
  year: number;
  revenue: number;
  costOfSales: number;
  operatingCosts: number;
  grossProfit: number;
  netProfit: number;
}

function buildFinancialProjectionData(
  application?: IFdApplicationType,
): FinancialRow[] {
  if (!application?.financialPerformance) return [];
  const data: FinancialRow[] = application.financialPerformance
    .map((fp) => ({
      year: fp.year,
      revenue: fp.revenue,
      costOfSales: fp.expenses,
      operatingCosts: 0,
      grossProfit: fp.profit,
      netProfit: fp.profit,
    }))
    .sort((a, b) => a.year - b.year);

  const revenue2025 = getProductionPlanRevenue(
    application?.productionPlans || [],
  );
  const costOfSales2025 = getTotalProductionCosts(
    application?.productionCosts?.filter((c) => c.year === 2025) || [],
  );
  const operatingCosts2025 = getTotalOperatingCosts(
    application?.operatingCosts?.filter((c) => c.year === 2025) || [],
  );
  const grossProfit2025 = revenue2025 - costOfSales2025;
  const netProfit2025 = grossProfit2025 - operatingCosts2025;

  data.push({
    year: 2025,
    revenue: revenue2025,
    costOfSales: costOfSales2025,
    operatingCosts: operatingCosts2025,
    grossProfit: grossProfit2025,
    netProfit: netProfit2025,
  });
  return data;
}

/* ───────────────────────── chart helpers / colours ───────────────────────── */

const chartMetrics: Array<{
  key: keyof FinancialRow;
  lineType: 'linear' | 'monotone';
}> = [
  {key: 'revenue', lineType: 'linear'},
  {key: 'costOfSales', lineType: 'monotone'},
  {key: 'grossProfit', lineType: 'monotone'},
  {key: 'operatingCosts', lineType: 'monotone'},
  {key: 'netProfit', lineType: 'monotone'},
];

const colorMap: Record<string, string> = {
  revenue: '#4CAF50',
  costOfSales: '#E91E63',
  operatingCosts: '#3F51B5',
  grossProfit: '#FF9800',
  netProfit: '#9C27B0',
};

const legendItems = [
  {key: 'all', label: 'Show all', color: '#333'},
  {key: 'revenue', label: 'Revenue', color: colorMap.revenue},
  {key: 'costOfSales', label: 'Cost of service', color: colorMap.costOfSales},
  {
    key: 'operatingCosts',
    label: 'Operating costs',
    color: colorMap.operatingCosts,
  },
  {key: 'grossProfit', label: 'Gross profit', color: colorMap.grossProfit},
  {key: 'netProfit', label: 'Net profit', color: colorMap.netProfit},
];

const orderMap: Record<string, number> = {
  revenue: 1,
  costOfSales: 2,
  grossProfit: 3,
  operatingCosts: 4,
  netProfit: 5,
};

/* tooltip helpers */
interface MyTooltipItem {
  name?: string;
}
const tooltipNameMap: Record<string, string> = {
  revenue: 'Revenue',
  costOfSales: 'Cost of service',
  operatingCosts: 'Operating costs',
  grossProfit: 'Gross profit',
  netProfit: 'Net profit',
};

/* misc visual helpers */
const getCreditScoreBg = (s: number) =>
  s > 600 ? '#E9FAF2' : s >= 450 ? '#FFF3E5' : '#D53943';
const getCompletionColor = (p: number) =>
  p < 50 ? '#D53943' : p < 75 ? '#FFA726' : '#2AB573';
const millionFormatter = (v: number) =>
  v >= 1_000_000
    ? `R${(v / 1_000_000).toFixed(1)}m`
    : v >= 1_000
    ? `R${(v / 1_000).toFixed(1)}k`
    : `R${v}`;
const yearTickFormatter = (v: number) =>
  v === 2025 ? '2025 (Projected)' : String(v);

/* production-history helper */
function getBarChartData(app?: IFdApplicationType, planId?: string) {
  if (!app || !planId) return [];
  const plan = app.productionPlans?.find((p) => p.id === planId);
  const cropId = plan?.crop?.id;
  const hist = app.productionHistory
    ?.filter((h) => h.crop?.id === cropId)
    .sort((a, b) => a.year - b.year);
  return [
    ...(hist || []).map((h) => ({
      year: h.year,
      hectares: h.numberOfHectaresFarmed,
      yield: h.yieldPerHectare,
    })),
    {
      year: 2025,
      hectares: plan?.numberOfHectares || 0,
      yield: plan?.estimatedYield || 0,
    },
  ];
}

/* split 12-digit reg number to 4-6-2 */
function splitRegNumber(reg: string) {
  const cleaned = reg.replace(/\D/g, '');
  if (cleaned.length < 8 || cleaned.length > 14) return null;
  const regNumber1 = cleaned.slice(0, 4);
  const regNumber3 = cleaned.slice(-2);
  const middleRaw = cleaned.slice(4, -2);
  const regNumber2 = middleRaw.padStart(6, '0').slice(-6);
  return {regNumber1, regNumber2, regNumber3};
}

/* ===================================================================== */
/*                               COMPONENT                               */
/* ===================================================================== */

type SnapShotTabProps = {
  application?: IFdApplicationType;
  traderApplication?: ITraderApplication; // ← NEW
  onDownload: () => void;
  onGeneratePlan: () => void;
};

const SnapShotTab: React.FC<SnapShotTabProps> = ({
  application,
  traderApplication, // ← NEW
  onDownload,
  onGeneratePlan,
}) => {
  /* ---------- state ---------- */
  const creditScore = 680;
  const [selectedProductionPlanId, setSelectedProductionPlanId] =
    useState<string>();
  const [activeMetric, setActiveMetric] = useState<
    | 'all'
    | 'revenue'
    | 'costOfSales'
    | 'operatingCosts'
    | 'grossProfit'
    | 'netProfit'
  >('all');
  const [appStatus, setAppStatus] = useState<EApplicationStateType>(
    application?.applicationState ?? EApplicationStateType.IN_PROGRESS,
  );
  const [downloadingCredit, setDownloadingCredit] = useState(false);
  const [downloadingCompanyCredit, setDownloadingCompanyCredit] =
    useState(false);

  /* ---------- sync status ---------- */
  useEffect(() => {
    if (application?.applicationState)
      setAppStatus(application.applicationState);
  }, [application]);

  /* ---------- helpers ---------- */
  const updateStatus = async (s: EApplicationStateType) => {
    if (!application?.id) return;
    const prev = appStatus;
    setAppStatus(s);
    try {
      await apiUpdateFdApplicationState(application.id, s);
    } catch (err) {
      console.error(err);
      setAppStatus(prev);
      alert('Unable to update status, please try again.');
    }
  };

  const handleDownloadCreditReport = async () => {
    if (!application?.applyingUser) return;
    setDownloadingCredit(true);
    try {
      const {name, surname, idNumber} = application.applyingUser;
      const {finalDocLink} = await apiRunItcTraderApplication({
        name,
        surname,
        idNumber,
        externalServiceRequest: true,
      });
      if (finalDocLink) {
        const a = document.createElement('a');
        a.href = finalDocLink;
        a.download = `Khula_ITC_${surname}_${name}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        alert('Could not obtain the credit-check PDF link. Please try again.');
      }
    } catch (err) {
      console.error(err);
      alert('Unable to download the credit report at this time.');
    } finally {
      setDownloadingCredit(false);
    }
  };

  function getCompanyRegNumber(
    fdApp?: IFdApplicationType,
    trApp?: ITraderApplication,
  ): string {
    /* 1️⃣ direct on the funding-desk app’s company */
    const direct =
      (fdApp?.company as any)?.companyRegNumber ||
      (fdApp?.company as any)?.registrationNumber;
    if (direct) return direct;

    /* 2️⃣ inside the trader-application’s KYC form */
    const regField = trApp?.forms
      ?.flatMap((f) => f.sections)
      .flatMap((s) => s.fields)
      .find(
        (f) =>
          f.id ===
          'private_company_form_company_verification_company_registration_number',
      );

    return (regField as any)?.value ?? '';
  }

  const handleDownloadCompanyCreditReport = async () => {
    /* 1️⃣  what we pulled out of the app */
    const reg = getCompanyRegNumber(application, traderApplication);
    console.log('[Company Credit] raw reg →', reg);

    /* 2️⃣  how splitRegNumber interprets it */
    const parts = splitRegNumber(reg);
    console.log('[Company Credit] split parts →', parts);

    if (!parts) {
      alert('Invalid company registration number.');
      return;
    }

    setDownloadingCompanyCredit(true);
    try {
      const res = await apiPerformCompanyCreditCheck({
        ...parts,
        refresh: false,
      });
      console.log('[Company Credit] API response →', res); // 3️⃣ API result

      if (res?.finalDocLink) {
        const a = document.createElement('a');
        a.href = res.finalDocLink;
        a.download = `Khula_Company_ITC_${reg}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        alert('Credit-report link unavailable. Please try later.');
      }
    } catch (err) {
      console.error('[Company Credit] request failed', err);
      alert('Unable to download company credit report.');
    } finally {
      setDownloadingCompanyCredit(false);
    }
  };

  const getStrokeColor = (k: string) =>
    activeMetric === 'all' || activeMetric === k ? colorMap[k] : '#ccc';

  /* ---------- derived ---------- */
  const financialData = useMemo(
    () => buildFinancialProjectionData(application),
    [application],
  );
  const barChartData = useMemo(
    () => getBarChartData(application, selectedProductionPlanId),
    [application, selectedProductionPlanId],
  );

  const completion = application?.completedSectionsPercentage ?? 0;
  const completionColor = getCompletionColor(completion);
  const incompleteSections = application?.incompleteSections || [];

  /* ---------- side-panel helpers ---------- */
  const handleEditFarm = () =>
    reduxToggleSidePanel(
      true,
      {panelType: ESidePanelView.EDIT_FD_FARM, data: application?.farm},
      false,
    );

  const handleEditFinancialHistory = () => {
    const data: FinancialHistorySidePanelData = {
      applicationId: application?.id ? +application.id : -1,
      companyId: application?.company?.id ? +application.company.id : -1,
      history: application?.financialPerformance || [],
    };
    reduxToggleSidePanel(
      true,
      {panelType: ESidePanelView.EDIT_FD_FINANCIAL_HISTORY, data},
      false,
    );
  };

  const handleEditProductionPlans = () => {
    const data: ProductionPlanAndHistorySidePanelData = {
      applicationId: application?.id ? +application.id : -1,
      farmId: application?.farm?.id ? +application.farm.id : -1,
      plans: application?.productionPlans ?? [],
      history: application?.productionHistory ?? [],
    };
    reduxToggleSidePanel(
      true,
      {panelType: ESidePanelView.EDIT_FD_PRODUCTION_PLANS, data},
      false,
    );
  };

  const handleProductionPlanClick = (id: string) =>
    setSelectedProductionPlanId(id);

  /* ---------- misc small helpers ---------- */
  const userName = () =>
    application
      ? `${application.applyingUser?.name} ${application.applyingUser?.surname}`
      : '';

  const getAsk = (lbl: string) => {
    const ask = application?.fundingAsk?.fundingRequestCosts?.find(
      (i) => i.label.toLowerCase() === lbl.toLowerCase(),
    );
    if (!ask) return 'R TBD';
    return `R${_NumberWithSpaces(ask.cost)}`;
  };

  const mandatoryAskLabels = ['fertiliser', 'chemicals', 'seed'];
  const otherAsks =
    application?.fundingAsk?.fundingRequestCosts?.filter(
      (i) => !mandatoryAskLabels.includes(i.label.toLowerCase()),
    ) || [];

  /* =================================================================== */
  /* ============================ RENDER =============================== */
  /* =================================================================== */

  return (
    <Box className="snapshot-tab">
      {/* ---------------- TOP BAR ---------------- */}
      <Paper className="snapshot-top-bar" elevation={0}>
        <Box className="top-bar-content">
          {/* ---- LEFT ---- */}
          <Box className="top-bar-left">
            <Typography className="funding-ask-label">Funding ask</Typography>
            <Typography className="funding-ask-amount">
              {_TotalFundingAsk(application)}
            </Typography>
            <Box className="funding-breakdown">
              <Box className="breakdown-item">
                <FontAwesomeIcon
                  icon={faLeaf}
                  style={{color: '#79716B', fontSize: 16}}
                />
                <Typography className="breakdown-value">
                  {getAsk('fertiliser')} Fertiliser
                </Typography>
              </Box>
              <Box className="breakdown-item">
                <FontAwesomeIcon
                  icon={faFlask}
                  style={{color: '#79716B', fontSize: 16}}
                />
                <Typography className="breakdown-value">
                  {getAsk('chemicals')} Chemical
                </Typography>
              </Box>
              <Box className="breakdown-item">
                <FontAwesomeIcon
                  icon={faSeedling}
                  style={{color: '#79716B', fontSize: 16}}
                />
                <Typography className="breakdown-value">
                  {getAsk('seed')} Seed
                </Typography>
              </Box>
              {otherAsks.map((item) => (
                <Box className="breakdown-item" key={item.id}>
                  <FontAwesomeIcon
                    icon={faPiggyBank}
                    style={{color: '#79716B', fontSize: 16}}
                  />
                  <Typography className="breakdown-value">
                    {getAsk(item.label)} {item.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* ---- RIGHT ---- */}
          <Box className="top-bar-right">
            <Box display="flex" alignItems="center" style={{gap: 8}}>
              <StatusDropdown value={appStatus} onChange={updateStatus} />
              <Box
                style={{
                  background: completionColor,
                  borderRadius: 12,
                  padding: '2px 8px',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: 12,
                  minWidth: 50,
                  textAlign: 'center',
                }}
              >
                {completion.toFixed(0)}%
              </Box>
            </Box>

            <Box display="flex" alignItems="center" style={{gap: 8}}>
              <Box
                className="credit-score-badge"
                style={{backgroundColor: getCreditScoreBg(creditScore)}}
              >
                <Typography variant="body2">
                  Credit Score:&nbsp;
                  {application?.applyingUser?.creditScore || ''}
                </Typography>
              </Box>
              <MuiTooltip title="Download latest credit report">
                <span>
                  <IconButton
                    size="small"
                    onClick={handleDownloadCreditReport}
                    disabled={downloadingCredit}
                  >
                    {downloadingCredit ? (
                      <CircularProgress size={18} thickness={5} />
                    ) : (
                      <FontAwesomeIcon icon={faDownload} />
                    )}
                  </IconButton>
                </span>
              </MuiTooltip>
            </Box>

            <Box
              className="action-buttons"
              display="flex"
              flexWrap="wrap"
              style={{gap: 8}}
            >
              <Button variant="contained" color="primary" onClick={onDownload}>
                Download to Excel
              </Button>
              <Button variant="outlined" onClick={onGeneratePlan}>
                Generate Business Plan
              </Button>
              <Button
                variant="outlined"
                onClick={handleDownloadCompanyCreditReport}
                disabled={downloadingCompanyCredit}
              >
                {downloadingCompanyCredit ? (
                  <CircularProgress size={18} thickness={5} />
                ) : (
                  'Company Credit Report'
                )}
              </Button>
            </Box>
          </Box>
        </Box>

        <Divider className="top-bar-divider" />

        {/* ---------------- PROFILE BAND ---------------- */}
        <Box className="profile-lower">
          <Box className="customer-profile">
            <Box display="flex" justifyContent="space-between">
              <Typography className="customer-label">
                Customer Profile
              </Typography>
            </Box>
            <Box className="customer-row">
              <Typography className="customer-name">{userName()}</Typography>
              <Typography className="customer-email">
                {application?.applyingUser?.email || ''}
              </Typography>
              <Typography className="customer-phone">
                {application?.applyingUser?.phoneNumber || ''}
              </Typography>
            </Box>
          </Box>

          <Box className="farm-profile">
            <Box display="flex" justifyContent="space-between">
              <Typography className="farm-label">Farm Profile</Typography>
              <MuiTooltip title="Edit Farm Profile">
                <IconButton size="small" onClick={handleEditFarm}>
                  <EditIcon fontSize="inherit" />
                </IconButton>
              </MuiTooltip>
            </Box>
            <Box className="farm-row">
              <Typography className="farm-hectares">
                {application?.farm?.ownedHectares} ha owned
              </Typography>
              <Typography className="farm-hectares">
                {application?.farm?.numberOfLeasedHectares} ha leased
              </Typography>
              <Typography className="farm-irrigated">
                {application?.farm?.drylandHectares} ha dryland
              </Typography>
              <Typography className="farm-irrigated">
                {application?.farm?.irrigatedHectares} ha irrigated
              </Typography>
            </Box>
          </Box>

          <Box className="missing-profile">
            <Typography className="missing-label">Missing Sections</Typography>
            <Box display="flex" flexWrap="wrap" style={{gap: 8}}>
              {incompleteSections.length === 0 ? (
                <Typography variant="body2">All done ✅</Typography>
              ) : (
                incompleteSections.map((s) => (
                  <Box
                    key={s}
                    style={{
                      background: '#F3F3F3',
                      borderRadius: 16,
                      padding: '2px 10px',
                      fontSize: 12,
                    }}
                  >
                    {s}
                  </Box>
                ))
              )}
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* ---------------- BOTTOM ROW ---------------- */}
      <Box className="bottom-row">
        {/* ----- Production history ----- */}
        <Paper className="snapshot-card production-history" elevation={0}>
          <Box display="flex" justifyContent="space-between">
            <Typography className="production-plan-label">
              2025 PRODUCTION PLAN
            </Typography>
            <MuiTooltip title="Edit Production Plans and History">
              <IconButton size="small" onClick={handleEditProductionPlans}>
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>

          <Box className="production-plan-crops">
            {application?.productionPlans?.map((plan) => (
              <Box
                key={plan.id}
                className={`crop-item ${
                  plan.id === selectedProductionPlanId ? 'selected' : ''
                }`}
                onClick={() => handleProductionPlanClick(plan.id)}
              >
                <Typography className="crop-hectare-yield">
                  {plan.numberOfHectares} ha ({plan.estimatedYield}t/ha)
                </Typography>
                <Typography className="crop-name">{plan.crop?.name}</Typography>
              </Box>
            ))}
          </Box>

          <Box className="production-history-graph">
            <Typography className="graph-title">
              Yield &amp; Hectares Over Time
            </Typography>
            <Typography variant="body2" className="graph-subtitle">
              (2022, 2023, 2024, 2025)
            </Typography>
            <Box className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={barChartData}
                  margin={{top: 20, right: 60, left: 20, bottom: 40}}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis
                    yAxisId="left"
                    orientation="left"
                    label={{
                      value: 'Yield (t/ha)',
                      angle: -90,
                      position: 'insideLeft',
                      fill: '#013333',
                      fontSize: 12,
                      fontWeight: 500,
                    }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    label={{
                      value: 'Hectares',
                      angle: 90,
                      position: 'insideRight',
                      fill: '#013333',
                      fontSize: 12,
                      fontWeight: 500,
                      dx: 15,
                    }}
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Bar
                    yAxisId="left"
                    dataKey="yield"
                    label={{position: 'top', fill: '#013333', fontSize: 10}}
                    radius={[10, 10, 0, 0]}
                  >
                    {barChartData.map((e, i) => (
                      <Cell
                        key={i}
                        fill={e.year < 2025 ? '#bfbfbf' : '#2AB573'}
                      />
                    ))}
                  </Bar>
                  <Bar
                    yAxisId="right"
                    dataKey="hectares"
                    label={{position: 'top', fill: '#2AB573', fontSize: 10}}
                    radius={[10, 10, 0, 0]}
                  >
                    {barChartData.map((e, i) => (
                      <Cell
                        key={i}
                        fill={e.year < 2025 ? '#9e9e9e' : '#013333'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Paper>

        {/* ----- Financial projections ----- */}
        <Paper className="snapshot-card financial-projections" elevation={0}>
          <Box display="flex" justifyContent="space-between">
            <Typography className="graph-title" gutterBottom>
              Financial Projections
            </Typography>
            <MuiTooltip title="Edit Customer Profile">
              <IconButton size="small" onClick={handleEditFinancialHistory}>
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>
          <Typography variant="body2" className="graph-subtitle">
            Past 3 years + Projected (2025)
          </Typography>

          <Box className="line-chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart margin={{top: 20, right: 40, left: 0, bottom: 20}}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="year"
                  allowDuplicatedCategory={false}
                  tickFormatter={yearTickFormatter}
                />
                <YAxis tickFormatter={millionFormatter} />
                <Tooltip
                  itemSorter={(i: MyTooltipItem) =>
                    orderMap[i.name || ''] || 99
                  }
                  labelFormatter={(v) =>
                    v === 2025 ? '2025 (Projected)' : String(v)
                  }
                  formatter={(v: number, n: string) => [
                    millionFormatter(v),
                    tooltipNameMap[n] || n,
                  ]}
                />
                {chartMetrics.map(({key, lineType}) => {
                  const stroke = getStrokeColor(key);
                  const solid = financialData
                    .slice(0, 3)
                    .map((d) => ({year: d.year, [key]: d[key]}));
                  const proj = financialData
                    .slice(2, 4)
                    .map((d) => ({year: d.year, [key]: d[key]}));
                  return (
                    <React.Fragment key={key}>
                      <Line
                        data={solid}
                        dataKey={key}
                        type={lineType}
                        stroke={stroke}
                        dot={{r: 3}}
                        activeDot={{r: 5}}
                      />
                      <Line
                        data={proj}
                        dataKey={key}
                        type={lineType}
                        stroke={stroke}
                        dot={{r: 3}}
                        activeDot={{r: 5}}
                        strokeDasharray="4 4"
                      />
                    </React.Fragment>
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </Box>

          <Box className="custom-legend">
            {legendItems.map((item) => {
              const isActive = activeMetric === item.key;
              return (
                <Box
                  key={item.key}
                  className="legend-button"
                  onClick={() =>
                    setActiveMetric(item.key as typeof activeMetric)
                  }
                  style={{
                    backgroundColor: isActive ? item.color : '#f2f2f2',
                    color: isActive ? '#fff' : '#000',
                  }}
                >
                  {item.label}
                </Box>
              );
            })}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default SnapShotTab;
