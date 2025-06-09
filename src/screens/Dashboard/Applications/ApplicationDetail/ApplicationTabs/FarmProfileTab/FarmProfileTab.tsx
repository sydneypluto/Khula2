import React, {useMemo, useState} from 'react';
import {
  Box,
  Divider,
  IconButton,
  Paper,
  Tooltip as MuiTooltip,
  Typography,
} from '@material-ui/core';

import {faLeaf as faLeafThin} from '@fortawesome/pro-thin-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';

import './FarmProfileTab.scss';
import {IFdApplicationType} from 'constants/interfaces';
import {ESidePanelView, formatDate} from 'constants/index';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import EditIcon from '@material-ui/icons/Edit';
import {reduxToggleSidePanel} from 'appredux/actions';

function buildProductionData(application?: IFdApplicationType) {
  if (!application) return [];
  const yearDataMap: Record<number, any> = {};

  application.productionPlans?.forEach((plan) => {
    const cropName = plan.crop?.name;
    if (!yearDataMap[2025]) yearDataMap[2025] = {year: 2025};
    yearDataMap[2025][`${cropName}Hectares`] = plan.numberOfHectares;
    yearDataMap[2025][`${cropName}Yield`] = plan.estimatedYield;
  });

  application.productionHistory?.forEach((history) => {
    const cropName = history.crop?.name;
    if (!yearDataMap[history.year])
      yearDataMap[history.year] = {year: history.year};
    yearDataMap[history.year][`${cropName}Hectares`] =
      history.numberOfHectaresFarmed;
    yearDataMap[history.year][`${cropName}Yield`] = history.yieldPerHectare;
  });

  return Object.values(yearDataMap).sort((a, b) => a.year - b.year);
}

function getLineKeys(
  application: IFdApplicationType | undefined,
  viewOption: 'area' | 'yield',
) {
  if (!application?.productionPlans) return [];
  return application.productionPlans?.map((productionPlan) => {
    const cropName = productionPlan.crop?.name;
    return viewOption === 'area' ? cropName + 'Hectares' : cropName + 'Yield';
  });
}

const lineColors: string[] = ['#0055ff', '#ff8800', '#9C27B0'];

const yearFormatter = (val: number) =>
  val === 2025 ? '2025 (Projected)' : String(val);

type FarmProfileTabProps = {
  application?: IFdApplicationType;
};

const FarmProfileTab: React.FC<FarmProfileTabProps> = ({
  application,
}: FarmProfileTabProps) => {
  const [viewOption, setViewOption] = useState<'area' | 'yield'>('area');
  const [activeLineKey, setActiveLineKey] = useState<'all' | string>('all');

  const productionData = useMemo(
    () => buildProductionData(application),
    [application],
  );

  const lineKeys = useMemo(
    () => getLineKeys(application, viewOption),
    [application, viewOption],
  );

  // If the line is active or if we are showing all
  function getStrokeColor(lineKey: string, index: number) {
    if (activeLineKey === 'all' || activeLineKey === lineKey) {
      return lineColors[index % lineColors.length];
    }
    return '#ccc'; // gray out inactive
  }

  const legendItems = useMemo(() => {
    return [
      {key: 'all', label: 'Show all', color: '#333'},
      ...lineKeys.map((key, index) => ({
        key: key,
        label: key.replace('Hectares', '').replace('Yield', ''),
        color: getStrokeColor(key, index),
      })),
    ];
  }, [lineKeys, activeLineKey]);

  const yAxisLabel =
    viewOption === 'area' ? 'Area planted (ha)' : 'Yield (t/ha)';

  const farm = application?.farm;

  const teamRoles =
    application?.team?.map((item) => item.farmTeamRole.name) || [];
  const uniqueTeamRoles = Array.from(new Set(teamRoles));

  const getTeamMembersByRole = (role: string) => {
    if (!application?.team) return [];
    return application.team.filter((team) => team.farmTeamRole.name === role);
  };

  const customerIds =
    application?.customers?.map((customer) => customer.customer.id) || [];
  const uniqueCustomerIds = Array.from(new Set(customerIds));

  const getCustomer = (customerId: string) => {
    if (!application?.customers) return undefined;
    return application.customers.find(
      (customer) => customer.customer.id === customerId,
    )?.customer;
  };

  const getCustomerCrops = (customerId: string) => {
    if (!application?.customers) return [];
    return application.customers
      .filter((customer) => customer.customer.id === customerId)
      .map((customer) => customer.crop);
  };

  const handleEditFarm = () => {
    const type = {
      panelType: ESidePanelView.EDIT_FD_FARM,
      data: application?.farm,
    };
    reduxToggleSidePanel(true, type, false);
  };

  return (
    <Box className="farm-profile-tab">
      {/* Left Card: Farm Details */}
      <Paper className="farm-details-card" elevation={0}>
        <Box
          display="flex"
          flexDirection="row"
          justifyContent="space-between"
          alignItems="center"
          marginBottom={2}
        >
          <Typography className="farm-details-heading">Farm Profile</Typography>
          <MuiTooltip title="Edit Farm Profile">
            <IconButton size="small" onClick={handleEditFarm}>
              <EditIcon fontSize="inherit" />
            </IconButton>
          </MuiTooltip>
        </Box>

        <Box className="detail-row">
          <Typography className="detail-label">Farm Location</Typography>
          <Typography className="detail-value">{farm?.address}</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Area Leased</Typography>
          <Typography className="detail-value">
            {farm?.numberOfLeasedHectares} hectares
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Lease End</Typography>
          <Typography className="detail-value">
            {farm?.leaseEndDate
              ? formatDate(farm?.leaseEndDate, 'YYYY-MM-DD')
              : 'N/A'}
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Area Owned</Typography>
          <Typography className="detail-value">
            {farm?.ownedHectares} hectares
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Under Irrigation</Typography>
          <Typography className="detail-value">
            {farm?.irrigatedHectares} hectares
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Dryland</Typography>
          <Typography className="detail-value">
            {farm?.drylandHectares} hectares
          </Typography>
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
                {lineKeys.map((lineKey, index) => {
                  const stroke = getStrokeColor(lineKey, index);

                  // Indices: 0..2 => 2022->2024, 2..3 => 2024->2025
                  const solidData = productionData.slice(0, 3).map((item) => ({
                    year: item.year,
                    [lineKey]: item[lineKey],
                  }));
                  const dottedData = productionData.slice(2, 4).map((item) => ({
                    year: item.year,
                    [lineKey]: item[lineKey],
                  }));

                  return (
                    <React.Fragment key={lineKey}>
                      {/* Solid line (2022->2024) */}
                      <Line
                        data={solidData}
                        type="linear"
                        dataKey={lineKey}
                        stroke={stroke}
                        dot={{r: 3}}
                        activeDot={{r: 5}}
                        // strokeDasharray="0"
                      />
                      {/* Dotted line (2024->2025) */}
                      <Line
                        data={dottedData}
                        type="linear"
                        dataKey={lineKey}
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
              const isActive = activeLineKey === item.key;
              const bgColor =
                item.key === 'all'
                  ? isActive
                    ? item.color
                    : '#f2f2f2'
                  : isActive
                  ? item.color
                  : '#f2f2f2';

              const textColor =
                isActive || (item.key === 'all' && activeLineKey === 'all')
                  ? '#fff'
                  : '#000';

              return (
                <Box
                  key={item.key}
                  className="legend-button"
                  onClick={() =>
                    setActiveLineKey(item.key as typeof activeLineKey)
                  }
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
            {uniqueTeamRoles.map((role) => (
              <Box className="team-column" key={role}>
                <Typography className="team-category">{role}</Typography>
                {getTeamMembersByRole(role).map((member) => (
                  <Typography key={member.id} className="team-name">
                    {member.name}
                  </Typography>
                ))}
              </Box>
            ))}
          </Box>
        </Paper>

        {/* Customers & Suppliers Card */}
        <Paper className="customers-suppliers-card" elevation={0}>
          <Typography className="cs-subheading">PRIMARY CUSTOMERS</Typography>
          <Box className="cs-list">
            {uniqueCustomerIds?.map((customerId) => (
              <Box key={customerId} className="cs-item">
                <Typography className="cs-name">
                  {getCustomer(customerId)?.name}
                </Typography>
                <Box className="cs-chips">
                  {getCustomerCrops(customerId).map((crop) => (
                    <Box key={crop.id} className="cs-chip">
                      <FontAwesomeIcon
                        icon={faLeafThin}
                        style={{
                          fontSize: '14px',
                          color: '#013333',
                          marginRight: '4px',
                        }}
                      />
                      {crop.name}
                    </Box>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>

          <Divider className="cs-divider" />

          <Typography className="cs-subheading">PRIMARY SUPPLIERS</Typography>
          <Box className="cs-list">
            {application?.suppliers
              ?.flatMap((supplier) => supplier.supplierList)
              .map((supplier) => (
                <Box key={supplier.id} className="cs-item">
                  <Typography className="cs-name">{supplier.name}</Typography>
                  <Box className="cs-chips">
                    {supplier.products.map((product) => (
                      <Box key={product.id} className="cs-chip">
                        <FontAwesomeIcon
                          icon={faLeafThin}
                          style={{
                            fontSize: '14px',
                            color: '#013333',
                            marginRight: '4px',
                          }}
                        />
                        {product.name}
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
            {application?.farmRisk?.map((risk) => (
              <Box key={risk.id} className="risk-row">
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
                    {risk.risk?.name}
                  </Box>
                </Box>
                <Box className="risk-col2">{risk.problem}</Box>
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
