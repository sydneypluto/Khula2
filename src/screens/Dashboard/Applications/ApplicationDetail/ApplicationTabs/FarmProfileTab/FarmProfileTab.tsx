import React, {useState} from 'react';
import {Box, Typography, Paper, Divider} from '@material-ui/core';
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import {faLeaf as faLeafThin} from '@fortawesome/pro-thin-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';

import './FarmProfileTab.scss';

/**
 * Dummy data for 3 crops: Potato, Yellow maize, Chillies
 * Past 3 years + next year (2025).
 */
const productionData = [
  {
    year: 2022,
    potatoArea: 15,
    maizeArea: 18,
    chilliesArea: 10,
    potatoYield: 5,
    maizeYield: 4,
    chilliesYield: 2,
  },
  {
    year: 2023,
    potatoArea: 20,
    maizeArea: 14,
    chilliesArea: 12,
    potatoYield: 5.2,
    maizeYield: 4.5,
    chilliesYield: 2.5,
  },
  {
    year: 2024,
    potatoArea: 25,
    maizeArea: 16,
    chilliesArea: 19,
    potatoYield: 5.4,
    maizeYield: 4.8,
    chilliesYield: 2.9,
  },
  {
    year: 2025, // next planting (Projected)
    potatoArea: 22,
    maizeArea: 20,
    chilliesArea: 18,
    potatoYield: 5.6,
    maizeYield: 5,
    chilliesYield: 3,
  },
];

const colorMap: Record<string, string> = {
  potato: '#FF9800', // orange
  maize: '#FFD700', // gold
  chillies: '#9C27B0', // purple
};

const legendItems = [
  {key: 'all', label: 'Show all', color: '#333'},
  {key: 'potato', label: 'Potato', color: colorMap.potato},
  {key: 'maize', label: 'Yellow maize', color: colorMap.maize},
  {key: 'chillies', label: 'Chillies', color: colorMap.chillies},
];

const yearFormatter = (val: number) =>
  val === 2025 ? '2025 (Projected)' : String(val);

// We’ll define which keys we use for each "viewOption"
const areaKeys = ['potatoArea', 'maizeArea', 'chilliesArea'];
const yieldKeys = ['potatoYield', 'maizeYield', 'chilliesYield'];

function sliceDataForLine(fullKey: string, start: number, end: number) {
  return productionData.slice(start, end + 1).map((item) => ({
    year: item.year,
    [fullKey]: item[fullKey as keyof typeof item],
  }));
}

// Team data
const teamData = {
  accounts: ['Alex Brand', 'Matthew Piper', 'Riana Steyn'],
  sales: ['Owen du Plessis', 'Sipho Zondi', 'Mariaan Venter'],
  agronomy: ['Banele Mthembu', 'Sarah Langley'],
};

// Example customers/suppliers
const customersData = [
  {name: 'AFGRI', products: ['Compost', 'Fresh produce', 'Dairy products']},
  {name: 'Senwes', products: ['Fresh produce', 'Compost', 'Dairy products']},
  {name: 'VKB', products: ['Fresh produce', 'Dairy products']},
];

const suppliersData = [
  {name: 'AGT', supplies: ['Seeds', 'Fertiliser', 'Grains', 'Compost']},
];

// Some risk data
const risksData = [
  {
    icon: 'Weather',
    name: 'Drought',
    description:
      'Prolonged periods of low rainfall reduce water availability, leading to poor crop yields and livestock stress.',
    mitigation:
      // eslint-disable-next-line max-len
      'Implemented drought-resistant crop varieties, efficient irrigation systems (drip irrigation), soil moisture conservation (mulching), and water storage solutions.',
  },
  {
    icon: 'Weather',
    name: 'Extreme weather',
    description:
      'Storms, floods, and heatwaves can damage crops, erode soil, and disrupt farming operations.',
    mitigation:
      'Use weather forecasting tools, windbreaks or storage, irrigation management, and protective structures.',
  },
  {
    icon: 'Customer risk',
    name: 'Customer risk',
    description:
      'Changes in customer demand, price fluctuations, or late payments can lead to financial instability.',
    mitigation:
      // eslint-disable-next-line max-len
      'Diversify market channels, build strong customer relationships, adopt direct-to-consumer sales models, and center on cooperative or smaller markets.',
  },
  {
    icon: 'Transport risk',
    name: 'Transport risk',
    description:
      // eslint-disable-next-line max-len
      'Delays, poor infrastructure, or spoilage during transit can lead to financial losses and supply chain disruptions.',
    mitigation:
      // eslint-disable-next-line max-len
      'Optimise logistics planning, invest in proper storage and cold chain solutions, establish contingency routes, and work with reliable transport providers.',
  },
];

const FarmProfileTab: React.FC = () => {
  const [viewOption, setViewOption] = useState<'area' | 'yield'>('area');
  const [activeCrop, setActiveCrop] = useState<
    'all' | 'potato' | 'maize' | 'chillies'
  >('all');

  // Decide which data keys to use based on the toggle
  const lineKeys = viewOption === 'area' ? areaKeys : yieldKeys;

  function getCropKey(fullKey: string) {
    if (fullKey.includes('potato')) return 'potato';
    if (fullKey.includes('maize')) return 'maize';
    if (fullKey.includes('chillies')) return 'chillies';
    return '';
  }

  // If the line is active or if we are showing all
  function getStrokeColor(fullKey: string) {
    const cropKey = getCropKey(fullKey);
    if (activeCrop === 'all' || activeCrop === cropKey) {
      return colorMap[cropKey];
    }
    return '#ccc'; // gray out inactive
  }

  const yAxisLabel =
    viewOption === 'area' ? 'Area planted (ha)' : 'Yield (t/ha)';

  return (
    <Box className="farm-profile-tab">
      {/* Left Card: Farm Details */}
      <Paper className="farm-details-card" elevation={0}>
        <Typography className="farm-details-heading" gutterBottom>
          Farm Details
        </Typography>

        <Box className="detail-row">
          <Typography className="detail-label">Farm Location</Typography>
          <Typography className="detail-value">
            Bogafa Farming, NW Province
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Area Leased</Typography>
          <Typography className="detail-value">200 hectares</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Length of Lease</Typography>
          <Typography className="detail-value">5 years remaining</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Area Owned</Typography>
          <Typography className="detail-value">100 hectares</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Under Irrigation</Typography>
          <Typography className="detail-value">150 hectares</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Dryland</Typography>
          <Typography className="detail-value">50 hectares</Typography>
        </Box>
      </Paper>

      {/* Right Section: Four Cards */}
      <Box className="right-section">
        {/* Production History Card */}
        <Paper className="production-history-card" elevation={0}>
          <Box className="ph-header">
            <Typography className="ph-title">Production History</Typography>

            <Box className="ph-toggle">
              <Box
                className={`toggle-option ${
                  viewOption === 'area' ? 'selected' : ''
                }`}
                onClick={() => setViewOption('area')}
              >
                Area planted
              </Box>
              <Box
                className={`toggle-option ${
                  viewOption === 'yield' ? 'selected' : ''
                }`}
                onClick={() => setViewOption('yield')}
              >
                Yield per hectare
              </Box>
            </Box>
          </Box>

          <Box className="ph-chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              {/* We remove data={productionData} at the <LineChart> level */}
              <LineChart margin={{top: 20, right: 20, left: 20, bottom: 20}}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="year"
                  allowDuplicatedCategory={false}
                  tickFormatter={yearFormatter}
                  stroke="#267373"
                />
                <YAxis
                  stroke="#267373"
                  label={{
                    value: yAxisLabel,
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#267373',
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                />
                <Tooltip
                  labelFormatter={(val) =>
                    val === 2025 ? '2025 (Projected)' : String(val)
                  }
                />

                {/* For each line key, create two lines:
                    indices [0..2] => 2022->2024 (solid)
                    indices [2..3] => 2024->2025 (dotted)
                 */}
                {lineKeys.map((lk) => {
                  const stroke = getStrokeColor(lk);
                  const solidData = sliceDataForLine(lk, 0, 2);
                  const dottedData = sliceDataForLine(lk, 2, 3);

                  return (
                    <React.Fragment key={lk}>
                      {/* Solid line (2022->2024) */}
                      <Line
                        data={solidData}
                        type="linear"
                        dataKey={lk}
                        stroke={stroke}
                        dot={{r: 3}}
                        activeDot={{r: 5}}
                        strokeDasharray="0"
                      />
                      {/* Dotted line (2024->2025) */}
                      <Line
                        data={dottedData}
                        type="linear"
                        dataKey={lk}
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

          <Box className="ph-legend">
            {legendItems.map((item) => {
              const isActive = activeCrop === item.key;
              const bgColor =
                item.key === 'all'
                  ? isActive
                    ? item.color
                    : '#f2f2f2'
                  : isActive
                  ? item.color
                  : '#f2f2f2';

              const textColor =
                isActive || (item.key === 'all' && activeCrop === 'all')
                  ? '#fff'
                  : '#000';

              return (
                <Box
                  key={item.key}
                  className="legend-button"
                  onClick={() => setActiveCrop(item.key as typeof activeCrop)}
                  style={{backgroundColor: bgColor, color: textColor}}
                >
                  {item.label}
                </Box>
              );
            })}
          </Box>
        </Paper>

        {/* TEAM Card */}
        <Paper className="team-card" elevation={0}>
          <Typography className="team-heading" gutterBottom>
            TEAM
          </Typography>
          <Box className="team-row">
            <Box className="team-column">
              <Typography className="team-category">Accounts</Typography>
              {teamData.accounts.map((name, idx) => (
                <Typography key={idx} className="team-name">
                  {name}
                </Typography>
              ))}
            </Box>
            <Box className="team-column">
              <Typography className="team-category">Sales</Typography>
              {teamData.sales.map((name, idx) => (
                <Typography key={idx} className="team-name">
                  {name}
                </Typography>
              ))}
            </Box>
            <Box className="team-column">
              <Typography className="team-category">Agronomy</Typography>
              {teamData.agronomy.map((name, idx) => (
                <Typography key={idx} className="team-name">
                  {name}
                </Typography>
              ))}
            </Box>
          </Box>
        </Paper>

        {/* Customers & Suppliers Card */}
        <Paper className="customers-suppliers-card" elevation={0}>
          <Typography className="cs-subheading">PRIMARY CUSTOMERS</Typography>
          <Box className="cs-list">
            {customersData.map((cust, idx) => (
              <Box key={idx} className="cs-item">
                <Typography className="cs-name">{cust.name}</Typography>
                <Box className="cs-chips">
                  {cust.products.map((prod, i) => (
                    <Box key={i} className="cs-chip">
                      <FontAwesomeIcon
                        icon={faLeafThin}
                        style={{
                          fontSize: '14px',
                          color: '#013333',
                          marginRight: '4px',
                        }}
                      />
                      {prod}
                    </Box>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>

          <Divider className="cs-divider" />

          <Typography className="cs-subheading">PRIMARY SUPPLIERS</Typography>
          <Box className="cs-list">
            {suppliersData.map((supp, idx) => (
              <Box key={idx} className="cs-item">
                <Typography className="cs-name">{supp.name}</Typography>
                <Box className="cs-chips">
                  {supp.supplies.map((sup, i) => (
                    <Box key={i} className="cs-chip">
                      <FontAwesomeIcon
                        icon={faLeafThin}
                        style={{
                          fontSize: '14px',
                          color: '#013333',
                          marginRight: '4px',
                        }}
                      />
                      {sup}
                    </Box>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>

        {/* Top Risks Card => 3 columns */}
        <Paper className="top-risks-card" elevation={0}>
          <Box className="risks-header">
            <Typography className="risks-col-heading">TOP RISKS</Typography>
            <Typography className="risks-col-heading">Description</Typography>
            <Typography className="risks-col-heading">
              Mitigation method
            </Typography>
          </Box>

          <Box className="risks-table">
            {risksData.map((risk, index) => (
              <Box key={index} className="risk-row">
                <Box className="risk-col1">
                  <Box className="risk-chip">
                    <FontAwesomeIcon
                      icon={faLeafThin}
                      style={{
                        fontSize: '14px',
                        color: '#013333',
                        marginRight: '4px',
                      }}
                    />
                    {risk.name}
                  </Box>
                </Box>
                <Box className="risk-col2">{risk.description}</Box>
                <Box className="risk-col3">{risk.mitigation}</Box>
              </Box>
            ))}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default FarmProfileTab;
