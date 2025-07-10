import React, {useMemo, useState} from 'react';
import {
  Box,
  Divider,
  IconButton,
  Paper,
  Tooltip as MuiTooltip,
  Typography,
} from '@material-ui/core';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faChevronDown,
  faFlask,
  faLeaf,
  faSeedling,
} from '@fortawesome/pro-regular-svg-icons';
import './FinancialInformationTab.scss';
import {
  IFdApplicationType,
  IFdCrop,
  IFdOperatingCost,
  IFdProductionCost,
  IFdProductionPlan,
} from 'constants/interfaces';
import EditIcon from '@material-ui/icons/Edit';
import {ESidePanelView} from 'constants/index';
import {reduxToggleSidePanel} from 'appredux/actions';
import {
  AssetsSidePanelData,
  FinancialHistorySidePanelData,
  LiabilitiesSidePanelData,
  ProductionCostSidePanelData,
} from 'screens/Dashboard/utils/SidePanel/SidePanel';

type MonthlyCosts = {
  total: string;
  months: string[];
  quarters: string[];
  frequency: 'monthly' | 'once-off' | 'quarterly';
};

function buildFinancialProjectionData(application?: IFdApplicationType) {
  // map 2022..2024
  const data =
    application?.financialPerformance?.map((fp) => {
      const costOfSales = fp.expenses;
      const operatingCosts = 0;
      const grossProfit = fp.revenue - costOfSales;
      const netProfit = grossProfit - operatingCosts;
      return {
        year: fp.year,
        revenue: fp.revenue,
        costOfSales: costOfSales,
        operatingCosts: operatingCosts,
        grossProfit: fp.revenue - fp.expenses,
        netProfit: netProfit,
      };
    }) || [];
  data.sort((a, b) => a.year - b.year);

  // compute 2025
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

export function getProductionPlanRevenue(productionPlans: IFdProductionPlan[]) {
  let total = 0;
  productionPlans.forEach((plan) => {
    const hectares = plan.numberOfHectares || 0;
    const yieldPerHa = plan.estimatedYield || 0;
    const price = plan.estimatedPrice || 0;
    total += hectares * yieldPerHa * price;
  });
  return total;
}

export function getTotalProductionCosts(costs: IFdProductionCost[]) {
  let sum = 0;
  costs.forEach((year) => {
    const {seed, fertiliser, chemical} = year;
    sum += seed + fertiliser + chemical;
  });
  return sum;
}

export function getTotalOperatingCosts(costs: IFdOperatingCost[]) {
  let total = 0;
  try {
    for (const cost of costs) {
      const monthlyCosts: MonthlyCosts = JSON.parse(cost.monthlyCosts);

      switch (monthlyCosts.frequency) {
        case 'monthly':
          const numMonths = monthlyCosts.months?.length || 0;
          total += parseFloat(monthlyCosts.total) * numMonths;
          break;
        case 'quarterly':
          const numQuarters = monthlyCosts.quarters?.length || 0;
          total += parseFloat(monthlyCosts.total) * numQuarters;
          break;
        case 'once-off':
          total += parseFloat(monthlyCosts.total);
          break;
        default:
          throw new Error(
            `Unhandled monthlyCost.frequency: ${monthlyCosts.frequency}`,
          );
      }
    }
    return total;
  } catch (e) {
    console.error('Failed to calculate totalOperatingCosts', e);
    // alert('Failed to calculate operating costs. Please try again later.');
    return 0;
  }
}

function buildCropCardData(application?: IFdApplicationType) {
  if (!application) return [];
  const productionPlans2025 = application.productionPlans || [];
  const productionCost2025 =
    application.productionCosts?.filter((plan) => plan.year === 2025) || [];

  return productionPlans2025.map((plan) => {
    const costs = productionCost2025.find(
      (cost) => cost.crop?.id === plan.crop?.id,
    );

    const revenue =
      plan.numberOfHectares * plan.estimatedYield * plan.estimatedPrice;
    const seedCost = costs?.seed || 0;
    const fertilizerCost = costs?.fertiliser || 0;
    const chemicalCost = costs?.chemical || 0;
    const totalCost = seedCost + fertilizerCost + chemicalCost;
    const grossProfit = revenue - totalCost;

    return {
      crop: plan.crop,
      hectares: plan.numberOfHectares,
      revenue,
      grossProfit,
      costs: {
        id: costs?.id || '',
        seed: seedCost,
        fertilizer: fertilizerCost,
        chemical: chemicalCost,
      },
    };
  });
}

function getOperatingCostData(application?: IFdApplicationType) {
  const operatingCosts2025 =
    application?.operatingCosts?.filter((cost) => cost.year === 2025) || [];
  const totalOperatingCosts = getTotalOperatingCosts(operatingCosts2025);
  const categories: {name: string; value: number}[] = [];
  for (const cost of operatingCosts2025) {
    try {
      const monthlyCosts: MonthlyCosts = JSON.parse(cost.monthlyCosts);
      categories.push({
        name: cost?.expense?.name || '',
        value: parseFloat(monthlyCosts.total),
      });
    } catch (e) {
      console.error('Failed to get operatingCostData', e);
      // alert('Failed to calculate operating costs. Please try again later.');
    }
  }
  return {
    total: totalOperatingCosts,
    categories,
  };
}

/**
 * Colors used for each operating cost category segment.
 * Feel free to adjust or add more if needed.
 */
const opCostColors = [
  '#4CAF50',
  '#9C27B0',
  '#FFC107',
  '#03A9F4',
  '#E91E63',
  '#FF9800',
  '#8BC34A',
  '#FF5722',
];

export interface FinancialInformationTabProps {
  application?: IFdApplicationType;
}

const FinancialInformationTab: React.FC<FinancialInformationTabProps> = ({
  application,
}: FinancialInformationTabProps) => {
  const [selectedYear, setSelectedYear] = useState<2025 | 2024 | 2023 | 2022>(
    2025,
  );

  const allData = useMemo(
    () => buildFinancialProjectionData(application),
    [application],
  );

  const yearData = useMemo(
    () => allData.find((yearData) => yearData.year === selectedYear),
    [selectedYear, allData],
  );

  const cropData = useMemo(() => buildCropCardData(application), [application]);
  const operatingCostsData = useMemo(
    () => getOperatingCostData(application),
    [application],
  );

  // Simple currency format
  const formatCurrency = (val: number) =>
    'R' + val.toLocaleString(undefined, {minimumFractionDigits: 2});

  // Compare vs. previous year
  function getPrevYear(y: typeof selectedYear) {
    if (y === 2025) return 2024;
    if (y === 2024) return 2023;
    if (y === 2023) return 2022;
    return 0; // 2022 => no prev
  }

  const prevYear = useMemo(() => getPrevYear(selectedYear), [selectedYear]);
  const prevData = useMemo(
    () => allData.find((d) => d.year === prevYear),
    [allData, selectedYear],
  );

  // Helper for % change
  function getPercentChange(currentVal: number, prevVal: number | undefined) {
    if (!prevVal || prevVal === 0) return 0;
    const diff = currentVal - prevVal;
    return (diff / prevVal) * 100;
  }

  const lines = [
    {label: 'Revenue', key: 'revenue'},
    {label: 'Gross profit', key: 'grossProfit'},
    {label: 'Production costs', key: 'costOfSales'},
    {label: 'Operating costs', key: 'operatingCosts'},
    {label: 'Net profit', key: 'netProfit'},
  ];

  // For the operating costs segmented bar
  const costSegments = operatingCostsData.categories.map((cat, idx) => {
    const fraction = cat.value / operatingCostsData.total;
    const color = opCostColors[idx % opCostColors.length];
    return {...cat, fraction, color};
  });

  const handleEditFinancialHistory = () => {
    const type = {
      panelType: ESidePanelView.EDIT_FD_FINANCIAL_HISTORY,
      data: {
        applicationId: application?.id ? parseInt(application.id) : -1,
        companyId: application?.company?.id
          ? parseInt(application.company?.id)
          : -1,
        history: application?.financialPerformance || [],
      } as FinancialHistorySidePanelData,
    };
    reduxToggleSidePanel(true, type, false);
  };

  const handleEditOperatingCosts = () => {
    const type = {
      panelType: ESidePanelView.EDIT_FD_OPERATING_COSTS,
      data: {
        applicationId: application?.id ? parseInt(application.id) : -1,
        operatingCosts: application?.operatingCosts || [],
      },
    };
    reduxToggleSidePanel(true, type, false);
  };

  const handleEditAssets = () => {
    const type = {
      panelType: ESidePanelView.EDIT_FD_ASSETS,
      data: {
        applicationId: application?.id ? parseInt(application.id) : -1,
        farmId: application?.farm?.id ? parseInt(application.farm.id) : -1,
        assets: application?.assets || [],
      } as AssetsSidePanelData,
    };
    reduxToggleSidePanel(true, type, false);
  };

  const handleEditLiabilities = () => {
    const type = {
      panelType: ESidePanelView.EDIT_FD_LIABILITIES,
      data: {
        applicationId: application?.id ? parseInt(application.id) : -1,
        liabilities: application?.liabilities || [],
      } as LiabilitiesSidePanelData,
    };
    reduxToggleSidePanel(true, type, false);
  };

  const handleEditProductionCost = (
    productionCostId: string,
    crop: IFdCrop,
  ) => {
    console.log(application);
    const type = {
      panelType: ESidePanelView.EDIT_FD_PRODUCTION_COST,
      data: {
        applicationId: application?.id ? parseInt(application.id) : -1,
        productionCost: application?.productionCosts?.find(
          (cost) => cost.id === productionCostId,
        )!,
        crop: crop,
      } as ProductionCostSidePanelData,
    };
    reduxToggleSidePanel(true, type, false);
  };

  return (
    <Box className="financial-information-tab">
      {/* LEFT CARD => Financial History */}
      <Paper className="financial-history-card" elevation={0}>
        <Box
          display="flex"
          flexDirection="row"
          justifyContent="space-between"
          marginBottom={1}
          alignItems="center"
        >
          <Typography className="history-heading">Financial History</Typography>
          <MuiTooltip title="Edit Customer Profile">
            <IconButton size="small" onClick={handleEditFinancialHistory}>
              <EditIcon fontSize="inherit" />
            </IconButton>
          </MuiTooltip>
        </Box>

        <Box className="history-toggle">
          {[2025, 2024, 2023, 2022].map((year) => {
            const isSelected = selectedYear === year;
            return (
              <Box
                key={year}
                className={`toggle-option ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedYear(year as typeof selectedYear)}
              >
                {year}
              </Box>
            );
          })}
        </Box>

        {/* Mini P&L => 5 lines */}
        <Box className="mini-pnl">
          {yearData && (
            <>
              {lines.map((line) => {
                const val = (yearData as any)[line.key] || 0;
                const prevVal = prevData ? (prevData as any)[line.key] : 0;
                const pctChange = getPercentChange(val, prevVal);
                const arrow = pctChange > 0 ? '↑' : pctChange < 0 ? '↓' : '';
                const color =
                  pctChange > 0
                    ? '#009900'
                    : pctChange < 0
                    ? '#E53935'
                    : '#79716b';
                const isNeg = val < 0;

                return (
                  <Box className="pnl-row" key={line.key}>
                    <Box className="pnl-label">{line.label}</Box>
                    <Box
                      className="pnl-value"
                      style={{color: isNeg ? '#E53935' : '#013333'}}
                    >
                      {formatCurrency(val)}
                    </Box>
                    <Box className="pnl-change" style={{color}}>
                      {arrow} {Math.abs(pctChange).toFixed(2)}%
                    </Box>
                  </Box>
                );
              })}
            </>
          )}
        </Box>

        {/* Download statements button */}
        <Box className="download-button">
          Download statements
          <FontAwesomeIcon icon={faChevronDown} />
        </Box>
      </Paper>

      {/* RIGHT SECTION => 1) Projected Revenue & Production Costs, etc. */}
      <Box className="right-section">
        <Paper className="funding-ask-card" elevation={0}>
          <Box display="flex" justifyContent="space-between">
            <Typography className="funding-ask-heading">FUNDING ASK</Typography>

            <MuiTooltip title="Edit Funding Ask">
              <IconButton
                size="small"
                onClick={() =>
                  reduxToggleSidePanel(true, {
                    panelType: ESidePanelView.EDIT_FD_FUNDING_ASK,
                    data: {
                      applicationId: application?.id
                        ? parseInt(application.id)
                        : -1,
                      application, // pass the whole application object
                    },
                  })
                }
              >
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>
          <Divider className="heading-divider" />

          {(application?.fundingAsk?.fundingRequestCosts || []).map((c) => (
            <Box key={c.id} className="funding-ask-row">
              <Typography className="funding-ask-label">{c.label}</Typography>
              <Typography className="funding-ask-value">
                R{c.cost.toLocaleString()}
              </Typography>
            </Box>
          ))}

          <Divider style={{margin: '8px 0'}} />

          <Typography className="funding-ask-total">
            TOTAL: R
            {(
              application?.fundingAsk?.fundingRequestCosts?.reduce(
                (s, x) => s + x.cost,
                0,
              ) || 0
            ).toLocaleString()}
          </Typography>
        </Paper>

        {/* 1) Projected Revenue & Production Costs */}
        <Paper className="projected-revenue-card" elevation={0}>
          <Typography className="proj-rev-heading">
            PROJECTED REVENUE &amp; PRODUCTION COSTS
          </Typography>
          <Divider className="heading-divider" />

          <Box className="cards-grid">
            {cropData.map((item) => {
              const {crop, hectares, revenue, grossProfit, costs} = item;
              const gpIsNeg = grossProfit < 0;
              const gpIsPos = grossProfit > 0;

              // Compute gross margin = (grossProfit / revenue) * 100
              let grossMargin = 0;
              if (revenue > 0) {
                grossMargin = (grossProfit / revenue) * 100;
              }

              return (
                <Paper key={crop?.id} className="crop-card" elevation={0}>
                  <Box className="crop-card-header">
                    <Box className="crop-icon-wrapper">
                      <FontAwesomeIcon icon={faLeaf} />
                    </Box>
                    <Typography className="crop-title">
                      {crop?.name} ({hectares}Ha)
                    </Typography>
                    <MuiTooltip title="Edit Product Costs">
                      <IconButton
                        size="small"
                        onClick={() =>
                          handleEditProductionCost(costs.id, crop!)
                        }
                      >
                        <EditIcon fontSize="inherit" />
                      </IconButton>
                    </MuiTooltip>
                  </Box>

                  {/* GROSS PROFIT */}
                  <Box className="gp-row">
                    <Box className="row-between">
                      <Typography className="row-label heading-16">
                        Gross profit
                      </Typography>
                      <Box style={{textAlign: 'right'}}>
                        <Typography
                          className="row-value"
                          style={{
                            color: gpIsNeg
                              ? '#E53935'
                              : gpIsPos
                              ? '#259D64'
                              : '#013333',
                          }}
                        >
                          {formatCurrency(grossProfit)}
                        </Typography>
                        {revenue > 0 && (
                          <Typography className="gross-margin">
                            {grossMargin.toFixed(2)}%
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>

                  {/* REVENUE */}
                  <Box className="revenue-row">
                    <Box className="row-between">
                      <Typography className="row-label heading-16">
                        Revenue
                      </Typography>
                      <Typography className="row-value">
                        {formatCurrency(revenue)}
                      </Typography>
                    </Box>
                  </Box>

                  {/* PRODUCTION COSTS */}
                  <Typography className="prod-costs-title heading-16">
                    Production costs
                  </Typography>

                  <Box className="cost-row">
                    <Box className="cost-left">
                      <FontAwesomeIcon
                        icon={faLeaf}
                        style={{color: '#267373', fontSize: 12, marginRight: 4}}
                      />
                      <Typography className="cost-label">Fertilizer</Typography>
                    </Box>
                    <Typography className="cost-value">
                      {formatCurrency(costs.fertilizer)}
                    </Typography>
                  </Box>

                  <Box className="cost-row">
                    <Box className="cost-left">
                      <FontAwesomeIcon
                        icon={faSeedling}
                        style={{color: '#267373', fontSize: 12, marginRight: 4}}
                      />
                      <Typography className="cost-label">Seed</Typography>
                    </Box>
                    <Typography className="cost-value">
                      {formatCurrency(costs.seed)}
                    </Typography>
                  </Box>

                  <Box className="cost-row">
                    <Box className="cost-left">
                      <FontAwesomeIcon
                        icon={faFlask}
                        style={{color: '#267373', fontSize: 12, marginRight: 4}}
                      />
                      <Typography className="cost-label">Chemical</Typography>
                    </Box>
                    <Typography className="cost-value">
                      {formatCurrency(costs.chemical)}
                    </Typography>
                  </Box>
                </Paper>
              );
            })}
          </Box>
        </Paper>
        {/* 2) Projected Operating Costs */}
        <Paper className="operating-costs-card" elevation={0}>
          <Box
            display="flex"
            flexDirection="row"
            justifyContent="space-between"
          >
            <Typography className="op-costs-heading">
              PROJECTED OPERATING COSTS
            </Typography>
            <MuiTooltip title="Edit Costs">
              <IconButton size="small" onClick={handleEditOperatingCosts}>
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>
          <Divider className="heading-divider" />

          <Typography className="op-costs-total">
            {formatCurrency(operatingCostsData.total)}
          </Typography>

          <Box className="op-costs-bar-container">
            <Box className="op-costs-bar">
              {costSegments.map((seg) => (
                <Box
                  key={seg.name}
                  className="op-costs-segment"
                  style={{
                    width: `${(seg.fraction * 100).toFixed(1)}%`,
                    backgroundColor: seg.color,
                  }}
                />
              ))}
            </Box>
          </Box>

          <Box className="op-costs-legend">
            {costSegments.map((seg, idx) => (
              <Box key={idx} className="op-costs-legend-item">
                <Box
                  className="legend-color-dot"
                  style={{backgroundColor: seg.color}}
                />
                <Typography className="legend-label">
                  {seg.name} {formatCurrency(seg.value)}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>

        {/* 3) Assets */}
        <Paper className="assets-card" elevation={0}>
          <Box
            display="flex"
            flexDirection="row"
            justifyContent="space-between"
          >
            <Typography className="assets-heading">ASSETS</Typography>
            <MuiTooltip title="Edit Assets">
              <IconButton size="small" onClick={handleEditAssets}>
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>
          <Divider className="heading-divider" />

          <Box className="assets-grid">
            {(application?.assets || []).map((asset) => {
              const assetLine = `${
                asset.year
              } | R${asset.value.toLocaleString()} | ${asset.condition}`;

              return (
                <Paper key={asset.id} className="asset-item" elevation={0}>
                  <Box className="asset-row">
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className="asset-icon"
                    />
                    <Typography className="asset-name">
                      {asset.description || asset.make || asset.model}
                    </Typography>
                  </Box>
                  <Typography className="asset-info">{assetLine}</Typography>
                </Paper>
              );
            })}
          </Box>
        </Paper>
        {/* 4) Liabilities */}
        <Paper className="liabilities-card" elevation={0}>
          <Box
            display="flex"
            flexDirection="row"
            justifyContent="space-between"
          >
            <Typography className="liabilities-heading">LIABILITIES</Typography>
            <MuiTooltip title="Edit Liabilities">
              <IconButton size="small" onClick={handleEditLiabilities}>
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>
          <Divider className="heading-divider" />

          <Box className="liabilities-grid">
            {(application?.liabilities || []).map((liability) => {
              const statusClass = liability.inArrears ? 'overdue' : 'current';
              return (
                <Paper
                  key={liability.id}
                  className="liability-item"
                  elevation={0}
                >
                  {/* Top row: Type + Status chip on top-right */}
                  <Box className="liability-top-row">
                    <Typography className="liability-type">
                      {liability.liabilityAccountType?.name}
                    </Typography>

                    <Box className={`liability-status ${statusClass}`}>
                      {statusClass}
                    </Box>
                  </Box>

                  {/* Lender name below type */}
                  <Typography className="liability-lender">
                    {liability.lender}
                  </Typography>

                  {/* Row with 3 data points => original, outstanding, installment */}
                  <Box className="liability-details-row">
                    <Box className="detail-col">
                      <Typography className="detail-label">
                        Original amount
                      </Typography>
                      <Typography className="detail-value">
                        {formatCurrency(liability.creditLimitAmount)}
                      </Typography>
                    </Box>

                    <Box className="detail-col">
                      <Typography className="detail-label">
                        Amount outstanding
                      </Typography>
                      <Typography className="detail-value">
                        {formatCurrency(liability.currentBalanceLimit)}
                      </Typography>
                    </Box>

                    <Box className="detail-col">
                      <Typography className="detail-label">
                        Installment amount
                      </Typography>
                      <Typography className="detail-value">
                        {formatCurrency(liability.monthlyInstallmentAmount)}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              );
            })}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default FinancialInformationTab;
