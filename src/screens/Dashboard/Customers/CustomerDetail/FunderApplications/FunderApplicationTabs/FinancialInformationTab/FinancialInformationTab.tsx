import React, {useState} from 'react';
import {Box, Typography, Paper, Divider} from '@material-ui/core';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faChevronDown,
  faLeaf,
  faSeedling,
  faFlask,
} from '@fortawesome/pro-regular-svg-icons';
// Example: you might import light icons for the assets from pro-light:
// import {faTractor as faTractorLight} from '@fortawesome/pro-light-svg-icons';
import './FinancialInformationTab.scss';

/* ===========================
   1) LOGIC & DATA (from snapshot approach)
   =========================== */

// Historical financial data for 2022–2024
const financialPerformances = [
  {year: 2022, revenue: 1000000, expenses: 300000, profit: 700000},
  {year: 2023, revenue: 1200000, expenses: 350000, profit: 850000},
  {year: 2024, revenue: 1400000, expenses: 400000, profit: 1000000},
];

// Operating costs for 2025 (dummy)
const operatingCosts2025 = [
  {
    id: '1',
    monthlyCosts:
      '{"total":"80000","months":["January","March","April","May","June","July","August","October","December"],"frequency":"monthly"}',
  },
  {
    id: '2',
    monthlyCosts: '{"total":"80000","month":"March","frequency":"once-off"}',
  },
  {
    id: '3',
    monthlyCosts:
      '{"total":"50000","months":["February","March","April","May","June","July"],"frequency":"monthly"}',
  },
  {
    id: '4',
    monthlyCosts:
      '{"total":"40000","months":["January","February","March","April","May","June"],"frequency":"monthly"}',
  },
];

// Production costs data
const productionCostsData = [
  {cropId: 'WM', seed: 350000, fertilizer: 450000, chemicals: 80000},
  {cropId: 'SB', seed: 195000, fertilizer: 195000, chemicals: 195000},
  {cropId: 'P', seed: 450000, fertilizer: 300000, chemicals: 250000},
];

// Production plan for 2025
const productionPlan2025 = [
  {
    id: 10, // White Maize => 'WM'
    numberOfHectares: 100,
    estimatedYield: 6,
    estimatedPrice: 2000,
    cropKey: 'WM', // link to productionCostsData
    name: 'Yellow Maize',
  },
  {
    id: 11, // Sugar Beans => 'SB'
    numberOfHectares: 30,
    estimatedYield: 2,
    estimatedPrice: 1800,
    cropKey: 'SB',
    name: 'Sugar Beans',
  },
  {
    id: 12, // Potatoes => 'P'
    numberOfHectares: 10,
    estimatedYield: 50,
    estimatedPrice: 5500,
    cropKey: 'P',
    name: 'Potato',
  },
];

// Helpers: parse data for 2025
function getOperatingCostsFor2025() {
  let total = 0;
  operatingCosts2025.forEach((oc) => {
    try {
      const parsed = JSON.parse(oc.monthlyCosts);
      const freq = parsed.frequency;
      const cost = Number(parsed.total || 0);

      if (freq === 'monthly') {
        const months = parsed.months || [];
        total += cost * months.length;
      } else if (freq === 'once-off') {
        total += cost;
      }
    } catch (e) {}
  });
  return total;
}
function getProductionCostsFor2025() {
  let sum = 0;
  productionCostsData.forEach((pc) => {
    const {seed, fertilizer, chemicals} = pc;
    sum += seed + fertilizer + chemicals;
  });
  return sum;
}
function getRevenueFor2025() {
  let total = 0;
  productionPlan2025.forEach((plan) => {
    const hectares = plan.numberOfHectares || 0;
    const yieldPerHa = plan.estimatedYield || 0;
    const price = plan.estimatedPrice || 0;
    total += hectares * yieldPerHa * price;
  });
  return total;
}

/**
 * Build an array: 2022..2025 => { year, revenue, costOfSales, operatingCosts, grossProfit, netProfit }
 */
function buildFinancialProjectionData() {
  // map 2022..2024
  const data = financialPerformances.map((fp) => ({
    year: fp.year,
    revenue: fp.revenue,
    costOfSales: fp.expenses,
    operatingCosts: 0,
    grossProfit: fp.profit,
    netProfit: fp.profit,
  }));
  data.sort((a, b) => a.year - b.year);

  // compute 2025
  const revenue2025 = getRevenueFor2025();
  const costOfSales2025 = getProductionCostsFor2025();
  const operatingCosts2025Sum = getOperatingCostsFor2025();
  const grossProfit2025 = revenue2025 - costOfSales2025;
  const netProfit2025 = grossProfit2025 - operatingCosts2025Sum;

  data.push({
    year: 2025,
    revenue: revenue2025,
    costOfSales: costOfSales2025,
    operatingCosts: operatingCosts2025Sum,
    grossProfit: grossProfit2025,
    netProfit: netProfit2025,
  });

  return data;
}

/* ===========================
   2) BUILD THE CROP CARDS
   =========================== */

/**
 * For each item in productionPlan2025, find its matching productionCostsData
 * and compute:
 * - revenue = hectares * yield * price
 * - totalProductionCost = seed + fertilizer + chemicals
 * - grossProfit = revenue - totalProductionCost
 */
function buildCropCardData() {
  return productionPlan2025.map((plan) => {
    const {cropKey, name, numberOfHectares, estimatedYield, estimatedPrice} =
      plan;
    const matchedCost = productionCostsData.find((c) => c.cropId === cropKey);

    const revenue = numberOfHectares * estimatedYield * estimatedPrice;
    let totalCost = 0;
    let seedCost = 0;
    let fertCost = 0;
    let chemCost = 0;

    if (matchedCost) {
      seedCost = matchedCost.seed;
      fertCost = matchedCost.fertilizer;
      chemCost = matchedCost.chemicals;
      totalCost = seedCost + fertCost + chemCost;
    }
    const grossProfit = revenue - totalCost;

    return {
      cropName: name,
      hectares: numberOfHectares,
      revenue,
      grossProfit,
      costs: {
        seed: seedCost,
        fertilizer: fertCost,
        chemical: chemCost,
      },
    };
  });
}

/* ===========================
   3) PLACEHOLDER DATA FOR OTHER CARDS
   =========================== */

// Example placeholder data for operating costs
// We'll add more categories so the bar has more segments
const operatingCostsData = {
  total: 2963000, // for demonstration
  categories: [
    {name: 'Storage', value: 168000},
    {name: 'Diesel', value: 200000},
    {name: 'Salaries', value: 2400000},
    {name: 'Repairs', value: 50000},
    {name: 'Legal fees', value: 168000},
    {name: 'Mechanisation', value: 25000},
  ],
};

// Updated assets data for demonstration
const assetsData = [
  {
    name: 'Tractor',
    year: 2018,
    value: 250000,
    condition: 'Good',
    icon: '🚜',
  },
  {
    name: 'Irrigation System',
    year: 2020,
    value: 400000,
    condition: 'Excellent',
    icon: '💧',
  },
];

// Updated liabilities data
const liabilitiesData = [
  {
    type: 'Trade credit',
    lender: 'XYZ Lenders',
    originalAmount: 250000,
    outstanding: 120000,
    installment: 5400,
    status: 'Current',
  },
  {
    type: 'Overdraft',
    lender: 'Midway Financial',
    originalAmount: 120000,
    outstanding: 80000,
    installment: 5400,
    status: 'Overdue',
  },
  {
    type: 'Loan',
    lender: 'ABSA Bank Ltd',
    originalAmount: 250000,
    outstanding: 120000,
    installment: 5400,
    status: 'Current',
  },
];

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

const FinancialInformationTab: React.FC = () => {
  // Build data for 2022..2025
  const allData = buildFinancialProjectionData();

  // Toggle for year => "all" means 2025, or 2024, 2023, 2022
  const [selectedYear, setSelectedYear] = useState<'2025' | 2024 | 2023 | 2022>(
    '2025',
  );

  // Retrieve data for the chosen year
  function getSelectedYearData() {
    if (selectedYear === '2025') {
      return allData.find((d) => d.year === 2025);
    } else {
      return allData.find((d) => d.year === selectedYear);
    }
  }
  const yearData = getSelectedYearData();

  // Simple currency format
  function formatCurrency(val: number) {
    return 'R' + val.toLocaleString(undefined, {minimumFractionDigits: 2});
  }

  // Compare vs. previous year
  function getPrevYear(y: '2025' | 2024 | 2023 | 2022) {
    if (y === '2025') return 2024;
    if (y === 2024) return 2023;
    if (y === 2023) return 2022;
    return 0; // 2022 => no prev
  }
  const prevYear = getPrevYear(selectedYear);
  const prevData = allData.find((d) => d.year === prevYear);

  // Helper for % change
  function getPercentChange(currentVal: number, prevVal: number | undefined) {
    if (!prevVal || prevVal === 0) return 0;
    const diff = currentVal - prevVal;
    return (diff / prevVal) * 100;
  }

  // We'll show 5 lines
  const lines = [
    {label: 'Revenue', key: 'revenue'},
    {label: 'Gross profit', key: 'grossProfit'},
    {label: 'Production costs', key: 'costOfSales'},
    {label: 'Operating costs', key: 'operatingCosts'},
    {label: 'Net profit', key: 'netProfit'},
  ];

  // Build the final crop data array for the new cards
  const cropCards = buildCropCardData();

  // For the operating costs segmented bar
  const totalOpCost = operatingCostsData.total || 1; // fallback
  const costSegments = operatingCostsData.categories.map((cat, idx) => {
    const fraction = cat.value / totalOpCost;
    const color = opCostColors[idx % opCostColors.length];
    return {...cat, fraction, color};
  });

  return (
    <Box className="financial-information-tab">
      {/* LEFT CARD => Financial History */}
      <Paper className="financial-history-card" elevation={0}>
        <Typography className="history-heading">Financial History</Typography>

        <Box className="history-toggle">
          {['2025', 2024, 2023, 2022].map((yr) => {
            const isSelected = selectedYear === yr;
            return (
              <Box
                key={yr}
                className={`toggle-option ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedYear(yr as typeof selectedYear)}
              >
                {yr === '2025' ? '2025' : yr}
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
        {/* 1) Projected Revenue & Production Costs */}
        <Paper className="projected-revenue-card" elevation={0}>
          <Typography className="proj-rev-heading">
            PROJECTED REVENUE &amp; PRODUCTION COSTS
          </Typography>
          <Divider className="heading-divider" />

          <Box className="cards-grid">
            {cropCards.map((crop, idx) => {
              const {cropName, hectares, revenue, grossProfit, costs} = crop;
              const gpIsNeg = grossProfit < 0;
              const gpIsPos = grossProfit > 0;

              // Compute gross margin = (grossProfit / revenue) * 100
              let grossMargin = 0;
              if (revenue > 0) {
                grossMargin = (grossProfit / revenue) * 100;
              }

              return (
                <Paper key={idx} className="crop-card" elevation={0}>
                  <Box className="crop-card-header">
                    <Box className="crop-icon-wrapper">
                      <FontAwesomeIcon icon={faLeaf} />
                    </Box>
                    <Typography className="crop-title">
                      {cropName} ({hectares}Ha)
                    </Typography>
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
          <Typography className="op-costs-heading">
            PROJECTED OPERATING COSTS
          </Typography>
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
          <Typography className="assets-heading">ASSETS</Typography>
          <Divider className="heading-divider" />

          <Box className="assets-grid">
            {assetsData.map((asset, idx) => {
              const assetLine = `${
                asset.year
              } | R${asset.value.toLocaleString()} | ${asset.condition}`;

              return (
                <Paper key={idx} className="asset-item" elevation={0}>
                  <Box className="asset-row">
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className="asset-icon"
                    />
                    <Typography className="asset-name">{asset.name}</Typography>
                  </Box>
                  <Typography className="asset-info">{assetLine}</Typography>
                </Paper>
              );
            })}
          </Box>
        </Paper>

        {/* 4) Liabilities */}
        <Paper className="liabilities-card" elevation={0}>
          {/* (1) Heading => 12px, #79716B, 500 */}
          <Typography className="liabilities-heading">LIABILITIES</Typography>
          <Divider className="heading-divider" />

          <Box className="liabilities-grid">
            {liabilitiesData.map((liab, idx) => {
              // Determine if status is overdue or current => style the chip
              const statusClass = liab.status.toLowerCase(); // "overdue" or "current"

              return (
                <Paper key={idx} className="liability-item" elevation={0}>
                  {/* Top row: Type + Status chip on top-right */}
                  <Box className="liability-top-row">
                    <Typography className="liability-type">
                      {liab.type}
                    </Typography>

                    <Box className={`liability-status ${statusClass}`}>
                      {liab.status}
                    </Box>
                  </Box>

                  {/* Lender name below type */}
                  <Typography className="liability-lender">
                    {liab.lender}
                  </Typography>

                  {/* Row with 3 data points => original, outstanding, installment */}
                  <Box className="liability-details-row">
                    <Box className="detail-col">
                      <Typography className="detail-label">
                        Original amount
                      </Typography>
                      <Typography className="detail-value">
                        {formatCurrency(liab.originalAmount)}
                      </Typography>
                    </Box>

                    <Box className="detail-col">
                      <Typography className="detail-label">
                        Amount outstanding
                      </Typography>
                      <Typography className="detail-value">
                        {formatCurrency(liab.outstanding)}
                      </Typography>
                    </Box>

                    <Box className="detail-col">
                      <Typography className="detail-label">
                        Installment amount
                      </Typography>
                      <Typography className="detail-value">
                        {formatCurrency(liab.installment)}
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
