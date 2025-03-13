import React, {useState} from 'react';
import {Box, Typography, Paper, Divider} from '@material-ui/core';

import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faLeaf, faFlask, faSeedling} from '@fortawesome/pro-regular-svg-icons';
import './SnapShotTab.scss';
import {IFdApplicationType} from 'constants/interfaces';

/* ===========================
   1) DUMMY DATA FOR 2022–2024
   =========================== */

// const financialPerformances = [
//   {
//     id: '6',
//     year: 2022,
//     revenue: 1000000, // R1.0m
//     expenses: 300000, // costOfSales
//     profit: 700000, // R700k
//   },
//   {
//     id: '4',
//     year: 2023,
//     revenue: 1200000, // R1.2m
//     expenses: 350000, // R350k
//     profit: 850000, // R850k
//   },
//   {
//     id: '5',
//     year: 2024,
//     revenue: 1400000, // R1.4m
//     expenses: 400000, // R400k
//     profit: 1000000, // R1.0m
//   },
// ];

// const operatingCosts2025 = [
//   {
//     id: '1',
//     monthlyCosts:
//       // eslint-disable-next-line max-len
// eslint-disable-next-line max-len
//       '{"total":"80000","months":["January","March","April","May","June","July","August","October","December"],"quarters":[],"frequency":"monthly"}',
//     year: 2025,
//     expense: {id: '6', name: 'Garage Card'},
//   },
//   {
//     id: '2',
//     monthlyCosts:
//       '{"month":"March","total":"80000","months":[],"quarters":[],"frequency":"once-off"}',
//     year: 2025,
//     expense: {id: '12', name: 'Revolving Credit'},
//   },
//   {
//     id: '3',
//     monthlyCosts:
// eslint-disable-next-line max-len
//       '{"total":"50000","months":["February","March","April","May","June","July"],"quarters":[],"frequency":"monthly"}',
//     year: 2025,
//     expense: {id: '13', name: 'Fuel & Machinery'},
//   },
//   {
//     id: '4',
//     monthlyCosts:
// eslint-disable-next-line max-len
//       '{"total":"40000","months":["January","February","March","April","May","June"],"quarters":[],"frequency":"monthly"}',
//     year: 2025,
//     expense: {id: '14', name: 'Utilities'},
//   },
// ];

// const productionCostsData = [
//   {cropId: 'WM', seed: '350000', fertilizer: '450000', chemicals: '80000'},
//   {cropId: 'SB', seed: '195000', fertilizer: '195000', chemicals: '195000'},
//   {cropId: 'P', seed: '450000', fertilizer: '300000', chemicals: '250000'},
// ];

/**
 * Updated Production Plan Data for 2025:
 * Each entry reflects a different crop with a realistic number of hectares.
 */
const productionPlan2025 = [
  {
    id: 10,
    plantingDate: '2025-03-01T00:00:00.000Z',
    numberOfHectares: 100,
    estimatedYield: 6,
    estimatedPrice: 2000, // price per ton for White Maize
    crop: {id: 'WM', name: 'White Maize'},
  },
  {
    id: 11,
    plantingDate: '2025-03-01T00:00:00.000Z',
    numberOfHectares: 30,
    estimatedYield: 2,
    estimatedPrice: 1800, // price per ton for Sugar Beans
    crop: {id: 'SB', name: 'Sugar Beans'},
  },
  {
    id: 12,
    plantingDate: '2025-03-01T00:00:00.000Z',
    numberOfHectares: 10,
    estimatedYield: 50,
    estimatedPrice: 5500, // price per ton for Potatoes
    crop: {id: 'P', name: 'Potatoes'},
  },
];

/**
 * Historical production data for bar chart (2022–2024) for each crop.
 */
const productionHistoryByFarmId = [
  // White Maize (id: 10)
  {
    id: 10,
    numberOfHectaresFarmed: 45,
    yieldPerHectare: 5.5,
    year: 2022,
  },
  {
    id: 10,
    numberOfHectaresFarmed: 50,
    yieldPerHectare: 6,
    year: 2023,
  },
  {
    id: 10,
    numberOfHectaresFarmed: 55,
    yieldPerHectare: 6.5,
    year: 2024,
  },
  // Sugar Beans (id: 11)
  {
    id: 11,
    numberOfHectaresFarmed: 25,
    yieldPerHectare: 3.5,
    year: 2022,
  },
  {
    id: 11,
    numberOfHectaresFarmed: 28,
    yieldPerHectare: 4,
    year: 2023,
  },
  {
    id: 11,
    numberOfHectaresFarmed: 30,
    yieldPerHectare: 4.2,
    year: 2024,
  },
  // Potatoes (id: 12)
  {
    id: 12,
    numberOfHectaresFarmed: 35,
    yieldPerHectare: 8,
    year: 2022,
  },
  {
    id: 12,
    numberOfHectaresFarmed: 38,
    yieldPerHectare: 8.5,
    year: 2023,
  },
  {
    id: 12,
    numberOfHectaresFarmed: 40,
    yieldPerHectare: 9,
    year: 2024,
  },
];

// function getOperatingCostsFor2025(): number {
//   let total = 0;
//   operatingCosts2025.forEach((oc) => {
//     try {
//       const parsed = JSON.parse(oc.monthlyCosts);
//       const freq = parsed.frequency; // "monthly", "once-off", etc.
//       const cost = Number(parsed.total || 0);
//
//       if (freq === 'monthly') {
//         const months = parsed.months || [];
//         total += cost * months.length;
//       } else if (freq === 'once-off') {
//         total += cost;
//       }
//     } catch (e) {
//       // ignore parse errors
//     }
//   });
//   return total;
// }

// function getProductionCostsFor2025(): number {
//   let sum = 0;
//   productionCostsData.forEach((pc) => {
//     const seed = Number(pc.seed || 0);
//     const fert = Number(pc.fertilizer || 0);
//     const chem = Number(pc.chemicals || 0);
//     sum += seed + fert + chem;
//   });
//   return sum;
// }

// function getRevenueFor2025(): number {
//   let total = 0;
//   productionPlan2025.forEach((plan) => {
//     const hectares = plan.numberOfHectares || 0;
//     const yieldPerHa = plan.estimatedYield || 0;
//     const price = plan.estimatedPrice || 0;
//     total += hectares * yieldPerHa * price;
//   });
//   return total;
// }

/* ===========================
   3) BUILD FINANCIAL DATA
   =========================== */

// interface FinancialRow {
//   year: number;
//   revenue: number;
//   costOfSales: number;
//   operatingCosts: number;
//   grossProfit: number;
//   netProfit: number;
// }

// function buildFinancialProjectionData(): FinancialRow[] {
//   const data: FinancialRow[] = financialPerformances.map((fp) => ({
//     year: fp.year,
//     revenue: fp.revenue,
//     costOfSales: fp.expenses,
//     operatingCosts: 0,
//     grossProfit: fp.profit,
//     netProfit: fp.profit,
//   }));
//
//   data.sort((a, b) => a.year - b.year);
//
//   const revenue2025 = getRevenueFor2025();
//   const costOfSales2025 = getProductionCostsFor2025();
//   const operatingCosts2025Sum = getOperatingCostsFor2025();
//
//   const grossProfit2025 = revenue2025 - costOfSales2025;
//   const netProfit2025 = grossProfit2025 - operatingCosts2025Sum;
//
//   data.push({
//     year: 2025,
//     revenue: revenue2025,
//     costOfSales: costOfSales2025,
//     operatingCosts: operatingCosts2025Sum,
//     grossProfit: grossProfit2025,
//     netProfit: netProfit2025,
//   });
//
//   return data;
// }

// interface MyTooltipItem {
//   name?: string;
//   // Add other fields if needed
// }

// const tooltipNameMap: Record<string, string> = {
//   revenue: 'Revenue',
//   costOfSales: 'Cost of service',
//   operatingCosts: 'Operating costs',
//   grossProfit: 'Gross profit',
//   netProfit: 'Net profit',
// };

type SnapShotTabProps = {
  application: IFdApplicationType | null;
};

const SnapShotTab: React.FC<SnapShotTabProps> = ({
  application,
}: SnapShotTabProps) => {
  const creditScore = 680;
  const [selectedCropId, setSelectedCropId] = useState<number>(10);
  const [activeMetric, setActiveMetric] = useState<
    | 'all'
    | 'revenue'
    | 'costOfSales'
    | 'operatingCosts'
    | 'grossProfit'
    | 'netProfit'
  >('all');

  // const chartMetrics: Array<{
  //   key: keyof FinancialRow;
  //   lineType: 'linear' | 'monotone';
  // }> = [
  //   {key: 'revenue', lineType: 'linear'},
  //   {key: 'costOfSales', lineType: 'monotone'},
  //   {key: 'grossProfit', lineType: 'monotone'},
  //   {key: 'operatingCosts', lineType: 'monotone'},
  //   {key: 'netProfit', lineType: 'monotone'},
  // ];

  // Color map for each metric line
  const colorMap: Record<string, string> = {
    revenue: '#4CAF50',
    costOfSales: '#E91E63',
    operatingCosts: '#3F51B5',
    grossProfit: '#FF9800',
    netProfit: '#9C27B0',
  };

  // function getStrokeColor(metricKey: string) {
  //   if (activeMetric === 'all' || activeMetric === metricKey) {
  //     return colorMap[metricKey];
  //   }
  //   return '#ccc';
  // }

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

  function handleCropClick(cropId: number) {
    setSelectedCropId(cropId);
  }

  // const financialData: FinancialRow[] = buildFinancialProjectionData();
  //
  // function millionFormatter(val: number) {
  //   if (val >= 1000000) return `R${(val / 1000000).toFixed(1)}m`;
  //   if (val >= 1000) return `R${(val / 1000).toFixed(1)}k`;
  //   return `R${val}`;
  // }
  //
  // function yearTickFormatter(val: number) {
  //   return val === 2025 ? '2025 (Projected)' : String(val);
  // }

  // const orderMap: Record<string, number> = {
  //   revenue: 1,
  //   costOfSales: 2,
  //   grossProfit: 3,
  //   operatingCosts: 4,
  //   netProfit: 5,
  // };

  // Build bar chart data for selected crop
  const selectedCropHistory = productionHistoryByFarmId.filter(
    (r) => r.id === selectedCropId,
  );
  const selectedCropPlan = productionPlan2025.find(
    (p) => p.id === selectedCropId,
  );

  const barChartData = [
    {year: 2022, hectares: 0, yield: 0},
    {year: 2023, hectares: 0, yield: 0},
    {year: 2024, hectares: 0, yield: 0},
    {year: 2025, hectares: 0, yield: 0},
  ];

  // Fill from historical (2022..2024)
  selectedCropHistory.forEach((record) => {
    const idx = barChartData.findIndex((d) => d.year === record.year);
    if (idx !== -1) {
      barChartData[idx].hectares = record.numberOfHectaresFarmed;
      barChartData[idx].yield = record.yieldPerHectare;
    }
  });

  // Fill from plan (2025)
  if (selectedCropPlan) {
    const idx = barChartData.findIndex((d) => d.year === 2025);
    if (idx !== -1) {
      barChartData[idx].hectares = selectedCropPlan.numberOfHectares;
      barChartData[idx].yield = selectedCropPlan.estimatedYield;
    }
  }

  // Colors for bars
  // const yieldColorPast = '#bfbfbf';
  // const yieldColorProjected = '#2AB573';
  // const hectaresColorPast = '#9e9e9e';
  // const hectaresColorProjected = '#013333';

  console.log({application});

  function userName() {
    if (!application) return '';
    return (
      application?.applyingUser?.name + ' ' + application?.applyingUser?.surname
    );
  }

  return (
    <Box className="snapshot-tab">
      {/* FIRST CARD (TOP) */}
      <Paper className="snapshot-top-bar" elevation={0}>
        <Box className="top-bar-content">
          <Box className="top-bar-left">
            <Typography className="funding-ask-label">Funding ask</Typography>
            <Typography className="funding-ask-amount">R2 million</Typography>

            <Box className="funding-breakdown">
              <Box className="breakdown-item">
                <FontAwesomeIcon
                  icon={faLeaf}
                  style={{color: '#79716B', fontSize: '16px'}}
                />
                <Typography className="breakdown-value">
                  R1 million fertilizer
                </Typography>
              </Box>
              <Box className="breakdown-item">
                <FontAwesomeIcon
                  icon={faFlask}
                  style={{color: '#79716B', fontSize: '16px'}}
                />
                <Typography className="breakdown-value">
                  R500k chemical
                </Typography>
              </Box>
              <Box className="breakdown-item">
                <FontAwesomeIcon
                  icon={faSeedling}
                  style={{color: '#79716B', fontSize: '16px'}}
                />
                <Typography className="breakdown-value">R300k seed</Typography>
              </Box>
            </Box>
          </Box>

          <Box className="top-bar-right">
            <Typography variant="body2">
              Status: {application?.applicationState}
            </Typography>
            <Box
              className="credit-score-badge"
              style={{backgroundColor: getCreditScoreBg(creditScore)}}
            >
              <Typography variant="body2">
                Credit Score: {creditScore}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider className="top-bar-divider" />

        <Box className="profile-lower">
          <Box className="customer-profile">
            <Typography className="customer-label">Customer Profile</Typography>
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
            <Typography className="farm-label">Farm Profile</Typography>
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
        </Box>
      </Paper>

      {/* BOTTOM ROW */}
      <Box className="bottom-row">
        {/* Production History & Plan (Bar Chart) */}
        <Paper className="snapshot-card production-history" elevation={0}>
          <Typography className="production-plan-label">
            2025 PRODUCTION PLAN
          </Typography>
          <Box className="production-plan-crops">
            {productionPlan2025.map((crop) => (
              <Box
                key={crop.id}
                className={`crop-item ${
                  crop.id === selectedCropId ? 'selected' : ''
                }`}
                onClick={() => handleCropClick(crop.id)}
              >
                <Typography className="crop-hectare-yield">
                  {crop.numberOfHectares} ha ({crop.estimatedYield}t/ha)
                </Typography>
                <Typography className="crop-name">{crop.crop.name}</Typography>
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
              {/* <ResponsiveContainer width="100%" height={300}>*/}
              {/*  <BarChart*/}
              {/*    data={barChartData}*/}
              {/*    margin={{top: 20, right: 60, left: 20, bottom: 40}}*/}
              {/*  >*/}
              {/*    <CartesianGrid strokeDasharray="3 3" />*/}
              {/*    <XAxis dataKey="year" />*/}
              {/*    <YAxis*/}
              {/*      yAxisId="left"*/}
              {/*      orientation="left"*/}
              {/*      label={{*/}
              {/*        value: 'Yield (t/ha)',*/}
              {/*        angle: -90,*/}
              {/*        position: 'insideLeft',*/}
              {/*        fill: '#013333',*/}
              {/*        fontSize: 12,*/}
              {/*        fontWeight: 500,*/}
              {/*      }}*/}
              {/*    />*/}
              {/*    <YAxis*/}
              {/*      yAxisId="right"*/}
              {/*      orientation="right"*/}
              {/*      label={{*/}
              {/*        value: 'Hectares',*/}
              {/*        angle: 90,*/}
              {/*        position: 'insideRight',*/}
              {/*        fill: '#013333',*/}
              {/*        fontSize: 12,*/}
              {/*        fontWeight: 500,*/}
              {/*        dx: 15,*/}
              {/*      }}*/}
              {/*      allowDecimals={false}*/}
              {/*      axisLine={false}*/}
              {/*      tickLine={false}*/}
              {/*      mirror={false}*/}
              {/*      tickMargin={5}*/}
              {/*    />*/}
              {/*    <Tooltip />*/}

              {/*    <Bar*/}
              {/*      yAxisId="left"*/}
              {/*      dataKey="yield"*/}
              {/*      label={{position: 'top', fill: '#013333', fontSize: 10}}*/}
              {/*      radius={[10, 10, 0, 0]}*/}
              {/*    >*/}
              {/*      {barChartData.map((entry, index) => {*/}
              {/*        const fillColor =*/}
              {/*          entry.year < 2025 ? '#bfbfbf' : '#2AB573';*/}
              {/*        return <Cell key={`yield-${index}`} fill={fillColor} />;*/}
              {/*      })}*/}
              {/*    </Bar>*/}

              {/*    <Bar*/}
              {/*      yAxisId="right"*/}
              {/*      dataKey="hectares"*/}
              {/*      label={{position: 'top', fill: '#2AB573', fontSize: 10}}*/}
              {/*      radius={[10, 10, 0, 0]}*/}
              {/*    >*/}
              {/*      {barChartData.map((entry, index) => {*/}
              {/*        const fillColor =*/}
              {/*          entry.year < 2025 ? '#9e9e9e' : '#013333';*/}
              {/*        return (*/}
              {/*          <Cell key={`hectares-${index}`} fill={fillColor} />*/}
              {/*        );*/}
              {/*      })}*/}
              {/*    </Bar>*/}
              {/*  </BarChart>*/}
              {/* </ResponsiveContainer>*/}
            </Box>
          </Box>
        </Paper>

        {/* Financial Projections (Line Chart) */}
        <Paper className="snapshot-card financial-projections" elevation={0}>
          <Typography className="graph-title" gutterBottom>
            Financial Projections
          </Typography>
          <Typography variant="body2" className="graph-subtitle">
            Past 3 years + Projected (2025)
          </Typography>

          <Box className="line-chart-wrapper">
            {/* <ResponsiveContainer width="100%" height={300}>*/}
            {/*  /!* We do not pass data={financialData} here *!/*/}
            {/*  <LineChart margin={{top: 20, right: 40, left: 0, bottom: 20}}>*/}
            {/*    <CartesianGrid strokeDasharray="3 3" />*/}
            {/*    <XAxis*/}
            {/*      dataKey="year"*/}
            {/*      allowDuplicatedCategory={false}*/}
            {/*      tickFormatter={yearTickFormatter}*/}
            {/*    />*/}
            {/*    <YAxis tickFormatter={(val) => millionFormatter(val)} />*/}
            {/*    <Tooltip*/}
            {/*      itemSorter={(item: MyTooltipItem) => {*/}
            {/*        const name = item?.name || '';*/}
            {/*        return orderMap[name] || 99;*/}
            {/*      }}*/}
            {/*      labelFormatter={(val) =>*/}
            {/*        val === 2025 ? '2025 (Projected)' : String(val)*/}
            {/*      }*/}
            {/*      formatter={(val: number, name: string) => {*/}
            {/*        const displayName = tooltipNameMap[name] || name;*/}
            {/*        return [millionFormatter(val), displayName];*/}
            {/*      }}*/}
            {/*    />*/}

            {/* eslint-disable-next-line max-len */}
            {/*    /!* Instead of giving the LineChart one data array, we feed each Line a slice for 2022-24 & 2024-25 *!/*/}
            {/*    {chartMetrics.map(({key, lineType}) => {*/}
            {/*      const stroke = getStrokeColor(key);*/}

            {/*      // Indices: 0..2 => 2022->2024, 2..3 => 2024->2025*/}
            {/*      const solidData = financialData.slice(0, 3).map((item) => ({*/}
            {/*        year: item.year,*/}
            {/*        [key]: item[key],*/}
            {/*      }));*/}
            {/*      const dottedData = financialData.slice(2, 4).map((item) => ({*/}
            {/*        year: item.year,*/}
            {/*        [key]: item[key],*/}
            {/*      }));*/}

            {/*      return (*/}
            {/*        <React.Fragment key={key}>*/}
            {/*          /!* Solid portion (2022->2024) *!/*/}
            {/*          <Line*/}
            {/*            data={solidData}*/}
            {/*            dataKey={key}*/}
            {/*            type={lineType}*/}
            {/*            stroke={stroke}*/}
            {/*            dot={{r: 3}}*/}
            {/*            activeDot={{r: 5}}*/}
            {/*            strokeDasharray="0"*/}
            {/*          />*/}
            {/*          /!* Dotted portion (2024->2025) *!/*/}
            {/*          <Line*/}
            {/*            data={dottedData}*/}
            {/*            dataKey={key}*/}
            {/*            type={lineType}*/}
            {/*            stroke={stroke}*/}
            {/*            dot={{r: 3}}*/}
            {/*            activeDot={{r: 5}}*/}
            {/*            strokeDasharray="4 4"*/}
            {/*          />*/}
            {/*        </React.Fragment>*/}
            {/*      );*/}
            {/*    })}*/}
            {/*  </LineChart>*/}
            {/* </ResponsiveContainer>*/}
          </Box>

          {/* Custom legend “buttons” */}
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
