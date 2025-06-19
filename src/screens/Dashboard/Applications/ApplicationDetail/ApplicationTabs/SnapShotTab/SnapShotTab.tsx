/* eslint-disable react/jsx-no-undef */
import React, {useEffect, useMemo, useState} from 'react';
import {
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
  Typography,
  Tooltip as MuiTooltip,
  Select,
  MenuItem,
} from '@material-ui/core';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faFlask,
  faLeaf,
  faPiggyBank,
  faSeedling,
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
import {IFdApplicationType} from 'constants/interfaces';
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
} from '../FinancialInformationTab/FinancialInformationTab';
import {reduxToggleSidePanel} from 'appredux/actions';
import {
  FinancialHistorySidePanelData,
  ProductionPlanAndHistorySidePanelData,
} from 'screens/Dashboard/utils/SidePanel/SidePanel';
import {apiUpdateFdApplicationState} from 'constants/Api';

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
    application?.productionCosts?.filter((cost) => cost.year === 2025) || [],
  );
  const operatingCosts2025 = getTotalOperatingCosts(
    application?.operatingCosts?.filter((cost) => cost.year === 2025) || [],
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

type SnapShotTabProps = {
  application?: IFdApplicationType;
  onDownload: () => void;
  onGeneratePlan: () => void;
};

function getBarChartData(
  application?: IFdApplicationType,
  productionPlanId?: string,
) {
  if (!application || !productionPlanId) return [];
  const plan = application.productionPlans?.find(
    (p) => p.id === productionPlanId,
  );
  const cropId = plan?.crop?.id;
  const history = application.productionHistory
    ?.filter((h) => h.crop?.id === cropId)
    .sort((a, b) => a.year - b.year);
  return [
    ...(history || []).map((item) => ({
      year: item.year,
      hectares: item.numberOfHectaresFarmed,
      yield: item.yieldPerHectare,
    })),
    {
      year: 2025,
      hectares: plan?.numberOfHectares || 0,
      yield: plan?.estimatedYield || 0,
    },
  ];
}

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

function getCreditScoreBg(score: number) {
  if (score > 600) return '#E9FAF2';
  if (score >= 450) return '#FFF3E5';
  return '#D53943';
}

function getCompletionColor(p: number) {
  if (p < 50) return '#D53943';
  if (p < 75) return '#FFA726';
  return '#2AB573';
}

function millionFormatter(val: number) {
  if (val >= 1000000) return `R${(val / 1000000).toFixed(1)}m`;
  if (val >= 1000) return `R${(val / 1000).toFixed(1)}k`;
  return `R${val}`;
}

function yearTickFormatter(val: number) {
  return val === 2025 ? '2025 (Projected)' : String(val);
}

const orderMap: Record<string, number> = {
  revenue: 1,
  costOfSales: 2,
  grossProfit: 3,
  operatingCosts: 4,
  netProfit: 5,
};

const SnapShotTab: React.FC<SnapShotTabProps> = ({
  application,
  onDownload,
  onGeneratePlan,
}) => {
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

  const [appStatus, setAppStatus] = useState<EApplicationStateType | ''>('');

  useEffect(() => {
    if (application?.productionPlans?.[0])
      setSelectedProductionPlanId(application.productionPlans[0].id);
    if (application?.applicationState)
      setAppStatus(application.applicationState);
  }, [application]);

  const handleStatusChange = async (e: React.ChangeEvent<{value: unknown}>) => {
    const newState = e.target.value as EApplicationStateType;
    if (!application?.id || newState === appStatus) return;
    const prev = appStatus;
    setAppStatus(newState);
    try {
      await apiUpdateFdApplicationState(application.id, newState);
    } catch (err) {
      console.error('Status update failed', err);
      setAppStatus(prev);
      alert('Unable to update status, please try again.');
    }
  };

  function getStrokeColor(metricKey: string) {
    if (activeMetric === 'all' || activeMetric === metricKey)
      return colorMap[metricKey];
    return '#ccc';
  }

  function handleProductionPlanClick(id: string) {
    setSelectedProductionPlanId(id);
  }

  const financialData = useMemo(
    () => buildFinancialProjectionData(application),
    [application],
  );
  function userName() {
    if (!application) return '';
    return (
      application.applyingUser?.name + ' ' + application.applyingUser?.surname
    );
  }

  function getAsk(type: string) {
    const ask = application?.fundingAsk?.fundingRequestCosts?.find(
      (i) => i.label.toLowerCase() === type.toLowerCase(),
    );
    if (!ask) return 'R TBD';
    return 'R' + _NumberWithSpaces(ask.cost);
  }

  const mandatoryAskLabels = ['fertiliser', 'chemicals', 'seed'];
  const otherAsks =
    application?.fundingAsk?.fundingRequestCosts?.filter(
      (i) => !mandatoryAskLabels.includes(i.label.toLowerCase()),
    ) || [];
  const barChartData = useMemo(
    () => getBarChartData(application, selectedProductionPlanId),
    [application, selectedProductionPlanId],
  );

  const completion = application?.completedSectionsPercentage ?? 0;
  const completionColor = getCompletionColor(completion);
  const incompleteSections = application?.incompleteSections || [];

  const handleEditFarm = () => {
    reduxToggleSidePanel(
      true,
      {
        panelType: ESidePanelView.EDIT_FD_FARM,
        data: application?.farm,
      },
      false,
    );
  };
  const handleEditFinancialHistory = () => {
    const data: FinancialHistorySidePanelData = {
      applicationId: application?.id ? parseInt(application.id) : -1,
      companyId: application?.company?.id
        ? parseInt(application.company?.id)
        : -1,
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
      applicationId: application?.id ? parseInt(application.id) : -1,
      farmId: application?.farm?.id ? parseInt(application.farm.id) : -1,
      plans: application?.productionPlans ?? [],
      history: application?.productionHistory ?? [],
    };
    reduxToggleSidePanel(
      true,
      {panelType: ESidePanelView.EDIT_FD_PRODUCTION_PLANS, data},
      false,
    );
  };

  return (
    <Box className="snapshot-tab">
      <Paper className="snapshot-top-bar" elevation={0}>
        <Box className="top-bar-content">
          <Box className="top-bar-left">
            <Typography className="funding-ask-label">Funding ask</Typography>
            <Typography className="funding-ask-amount">
              {_TotalFundingAsk(application)}
            </Typography>
            <Box className="funding-breakdown">
              <Box className="breakdown-item">
                <FontAwesomeIcon
                  icon={faLeaf}
                  style={{color: '#79716B', fontSize: '16px'}}
                />
                <Typography className="breakdown-value">
                  {getAsk('fertiliser')} Fertiliser
                </Typography>
              </Box>
              <Box className="breakdown-item">
                <FontAwesomeIcon
                  icon={faFlask}
                  style={{color: '#79716B', fontSize: '16px'}}
                />
                <Typography className="breakdown-value">
                  {getAsk('chemicals')} Chemical
                </Typography>
              </Box>
              <Box className="breakdown-item">
                <FontAwesomeIcon
                  icon={faSeedling}
                  style={{color: '#79716B', fontSize: '16px'}}
                />
                <Typography className="breakdown-value">
                  {getAsk('seed')} Seed
                </Typography>
              </Box>
              {otherAsks.map((item) => (
                <Box className="breakdown-item" key={item.id}>
                  <FontAwesomeIcon
                    icon={faPiggyBank}
                    style={{color: '#79716B', fontSize: '16px'}}
                  />
                  <Typography className="breakdown-value">
                    {getAsk(item.label)} {item.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box className="top-bar-right">
            <Box display="flex" alignItems="center" style={{gap: 8}}>
              <Select
                value={appStatus}
                onChange={handleStatusChange}
                variant="outlined"
                style={{minWidth: 170}}
              >
                {Object.values(EApplicationStateType).map((state) => (
                  <MenuItem key={state} value={state}>
                    {state.replace(/_/g, ' ')}
                  </MenuItem>
                ))}
              </Select>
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
            <Box
              className="credit-score-badge"
              style={{backgroundColor: getCreditScoreBg(creditScore)}}
            >
              <Typography variant="body2">
                Credit Score:&nbsp;
                {application?.applyingUser?.creditScore || ''}
              </Typography>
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
              <Button variant="outlined" onClick={onDownload}>
                Company Credit Report
              </Button>
              {/* <Button variant="outlined" onClick={onDownload}>*/}
              {/*  AI Analysis Summary*/}
              {/* </Button>*/}
            </Box>
          </Box>
        </Box>

        <Divider className="top-bar-divider" />

        <Box className="profile-lower">
          <Box className="customer-profile">
            <Box
              display="flex"
              flexDirection="row"
              justifyContent="space-between"
            >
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
            <Box
              display="flex"
              flexDirection="row"
              justifyContent="space-between"
            >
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
            <Box
              className="missing-row"
              display="flex"
              flexWrap="wrap"
              style={{gap: 8}}
            >
              {incompleteSections.length === 0 ? (
                <Typography variant="body2">All done ✅</Typography>
              ) : (
                incompleteSections.map((s: string) => (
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

      <Box className="bottom-row">
        <Paper className="snapshot-card production-history" elevation={0}>
          <Box
            display="flex"
            flexDirection="row"
            justifyContent="space-between"
          >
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
                    mirror={false}
                    tickMargin={5}
                  />
                  <Tooltip />
                  <Bar
                    yAxisId="left"
                    dataKey="yield"
                    label={{
                      position: 'top',
                      fill: '#013333',
                      fontSize: 10,
                    }}
                    radius={[10, 10, 0, 0]}
                  >
                    {barChartData.map((entry, idx) => (
                      <Cell
                        key={`yield-${idx}`}
                        fill={entry.year < 2025 ? '#bfbfbf' : '#2AB573'}
                      />
                    ))}
                  </Bar>
                  <Bar
                    yAxisId="right"
                    dataKey="hectares"
                    label={{
                      position: 'top',
                      fill: '#2AB573',
                      fontSize: 10,
                    }}
                    radius={[10, 10, 0, 0]}
                  >
                    {barChartData.map((entry, idx) => (
                      <Cell
                        key={`hectares-${idx}`}
                        fill={entry.year < 2025 ? '#9e9e9e' : '#013333'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Paper>

        <Paper className="snapshot-card financial-projections" elevation={0}>
          <Box
            display="flex"
            flexDirection="row"
            justifyContent="space-between"
          >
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
                <YAxis tickFormatter={(val) => millionFormatter(val)} />
                <Tooltip
                  itemSorter={(item: MyTooltipItem) =>
                    orderMap[item.name || ''] || 99
                  }
                  labelFormatter={(val) =>
                    val === 2025 ? '2025 (Projected)' : String(val)
                  }
                  formatter={(val: number, name: string) => [
                    millionFormatter(val),
                    tooltipNameMap[name] || name,
                  ]}
                />
                {chartMetrics.map(({key, lineType}) => {
                  const stroke = getStrokeColor(key);
                  const solidData = financialData
                    .slice(0, 3)
                    .map((item) => ({year: item.year, [key]: item[key]}));
                  const dottedData = financialData
                    .slice(2, 4)
                    .map((item) => ({year: item.year, [key]: item[key]}));
                  return (
                    <React.Fragment key={key}>
                      <Line
                        data={solidData}
                        dataKey={key}
                        type={lineType}
                        stroke={stroke}
                        dot={{r: 3}}
                        activeDot={{r: 5}}
                      />
                      <Line
                        data={dottedData}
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
              const bgColor =
                item.key === 'all'
                  ? isActive
                    ? item.color
                    : '#f2f2f2'
                  : isActive
                  ? item.color
                  : '#f2f2f2';
              const textColor =
                isActive || (item.key === 'all' && activeMetric === 'all')
                  ? '#fff'
                  : '#000';
              return (
                <Box
                  key={item.key}
                  className="legend-button"
                  onClick={() =>
                    setActiveMetric(item.key as typeof activeMetric)
                  }
                  style={{backgroundColor: bgColor, color: textColor}}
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
