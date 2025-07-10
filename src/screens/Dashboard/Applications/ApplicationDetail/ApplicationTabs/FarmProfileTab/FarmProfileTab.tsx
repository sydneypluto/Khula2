/* FarmProfileTab.tsx */

import React, {useEffect, useMemo, useState} from 'react';
import {
  Box,
  Divider,
  IconButton,
  Paper,
  Tooltip as MuiTooltip,
  Typography,
} from '@material-ui/core';
import {
  CartesianGrid,
  Line as ReLine,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {faLeaf as faLeafThin} from '@fortawesome/pro-thin-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import EditIcon from '@material-ui/icons/Edit';
import {reduxToggleSidePanel} from 'appredux/actions';

import './FarmProfileTab.scss';
import {IFdApplicationType} from 'constants/interfaces';
import {ESidePanelView, formatDate} from 'constants/index';
import {apiGetFarmerSuppliersByApplicationId} from 'constants/Api';

/* ---------- helpers ---------- */

const fmtHectares = (v?: number | null) =>
  v == null ? 'None' : `${v} hectares`;

const getProjectedYear = (plan: {plantingDate?: string | null}) =>
  plan?.plantingDate ? new Date(plan.plantingDate).getFullYear() : 2025;

/* convert Unix-seconds → YYYY-MM-DD for display */
const fmtLeaseEnd = (ts?: number | null) =>
  ts ? formatDate(new Date(ts * 1000).toISOString(), 'YYYY-MM-DD') : 'N/A';

function buildProductionData(app?: IFdApplicationType) {
  if (!app) return [];
  const byYear: Record<number, any> = {};

  app.productionHistory?.forEach((h) => {
    const yr = h.year;
    const crop = h.crop?.name ?? 'Unknown';
    if (!byYear[yr]) byYear[yr] = {year: yr};
    byYear[yr][`${crop}Hectares`] = h.numberOfHectaresFarmed;
    byYear[yr][`${crop}Yield`] = h.yieldPerHectare;
  });

  app.productionPlans?.forEach((p) => {
    const yr = getProjectedYear(p);
    const crop = p.crop?.name ?? 'Unknown';
    if (!byYear[yr]) byYear[yr] = {year: yr};
    byYear[yr][`${crop}Hectares`] = p.numberOfHectares;
    byYear[yr][`${crop}Yield`] = p.estimatedYield;
  });

  return Object.values(byYear).sort((a, b) => a.year - b.year);
}

function getLineKeys(
  app: IFdApplicationType | undefined,
  view: 'area' | 'yield',
) {
  const set = new Set<string>();
  const suffix = view === 'area' ? 'Hectares' : 'Yield';
  app?.productionHistory?.forEach((h) => set.add(`${h.crop?.name}${suffix}`));
  app?.productionPlans?.forEach((p) => set.add(`${p.crop?.name}${suffix}`));
  return Array.from(set);
}

const colors = ['#0055ff', '#ff8800', '#9C27B0'];
const yearFormatter = (v: number) =>
  v === 2025 ? '2025 (Projected)' : String(v);

/* ---------- custom tooltip ---------- */
const CustomTooltip = ({active, payload, label}: any) => {
  if (!active || !payload?.length) return null;
  const seen = new Set<string>();
  const items = payload.filter((p: any) => {
    if (p.value == null) return false;
    if (seen.has(p.name)) return false;
    seen.add(p.name);
    return true;
  });
  return (
    <Paper style={{padding: 8}}>
      <Typography variant="subtitle2">{label}</Typography>
      {items.map((it: any) => (
        <Typography key={it.name} style={{color: it.color, fontSize: 12}}>
          {it.name} : {it.value}
        </Typography>
      ))}
    </Paper>
  );
};

/* ---------- component ---------- */
type Props = {application?: IFdApplicationType};

const FarmProfileTab: React.FC<Props> = ({application}) => {
  const [view, setView] = useState<'area' | 'yield'>('area');
  const [activeLine, setActiveLine] = useState<'all' | string>('all');

  /* latest supplier-product rows */
  const [pairRows, setPairRows] = useState<any[]>([]);
  useEffect(() => {
    if (!application?.id) return;
    apiGetFarmerSuppliersByApplicationId(application.id).then((rows) =>
      setPairRows(rows || []),
    );
  }, [application?.id]);

  const chartData = useMemo(
    () => buildProductionData(application),
    [application],
  );
  const lineKeys = useMemo(
    () => getLineKeys(application, view),
    [application, view],
  );
  const farm = application?.farm;

  /* ---------------- SUPPLIERS ---------------- */
  const supplierList = useMemo(() => {
    const raw: any[] = pairRows.length
      ? pairRows
      : application?.suppliers || [];
    if (!raw.length) return [];
    const pushOnce = (
      arr: {id: string; name: string}[],
      item: {id: string; name: string},
    ) => {
      if (!arr.find((x) => x.id === item.id)) arr.push(item);
    };
    const map = new Map<
      string,
      {id: string; name: string; products: {id: string; name: string}[]}
    >();
    raw.forEach((row) => {
      const sup = row.supplierList ?? row;
      if (!map.has(sup.id))
        map.set(sup.id, {id: sup.id, name: sup.name, products: []});
      if (row.supplierProductList) {
        pushOnce(map.get(sup.id)!.products, {
          id: String(row.supplierProductList.id),
          name: row.supplierProductList.name,
        });
      }
      if (Array.isArray(sup.products)) {
        sup.products.forEach((p: any) =>
          pushOnce(map.get(sup.id)!.products, {id: String(p.id), name: p.name}),
        );
      }
    });
    return Array.from(map.values());
  }, [pairRows, application?.suppliers]);

  /* ---------------- TEAM & CUSTOMERS ---------------- */
  const uniqRoles = useMemo(
    () =>
      Array.from(
        new Set(application?.team?.map((t) => t.farmTeamRole.name) || []),
      ),
    [application?.team],
  );
  const membersByRole = (role: string) =>
    application?.team?.filter((t) => t.farmTeamRole.name === role) || [];

  const uniqCustomerIds = useMemo(
    () =>
      Array.from(
        new Set(application?.customers?.map((c) => c.customer.id) || []),
      ),
    [application?.customers],
  );
  const customerById = (id: string) =>
    application?.customers?.find((c) => c.customer.id === id)?.customer;
  const cropsByCustomer = (id: string) =>
    application?.customers
      ?.filter((c) => c.customer.id === id)
      .map((c) => c.crop) || [];

  /* ---------------- RISKS ---------------- */
  const uniqFarmRisk = useMemo(() => {
    const seen = new Set<number>();
    return (application?.farmRisk || []).filter((r) => {
      const rid = r.risk?.id;
      if (rid == null) return true;
      if (seen.has(rid)) return false;
      seen.add(rid);
      return true;
    });
  }, [application?.farmRisk]);

  /* ---------------- side-panel handlers ---------------- */
  const handleEditFarm = () =>
    reduxToggleSidePanel(
      true,
      {panelType: ESidePanelView.EDIT_FD_FARM, data: farm},
      false,
    );
  const handleEditTeam = () =>
    reduxToggleSidePanel(true, {
      panelType: ESidePanelView.EDIT_FD_FARM_TEAM,
      data: {applicationId: application?.id, team: application?.team || []},
    });
  const handleEditCustomers = () =>
    reduxToggleSidePanel(true, {
      panelType: ESidePanelView.EDIT_FD_CUSTOMERS,
      data: {
        applicationId: application?.id,
        customerSuppliers: application?.customers || [],
      },
    });
  const handleEditSuppliers = () =>
    reduxToggleSidePanel(true, {
      panelType: ESidePanelView.EDIT_FD_SUPPLIERS,
      data: {applicationId: application?.id, farmerSuppliers: pairRows},
    });
  const handleEditRisks = () =>
    reduxToggleSidePanel(true, {
      panelType: ESidePanelView.EDIT_FD_RISKS,
      data: {applicationId: application?.id},
    });

  /* ---------------- legend ---------------- */
  const stroke = (key: string, idx: number) =>
    activeLine === 'all' || activeLine === key
      ? colors[idx % colors.length]
      : '#ccc';

  const legend = useMemo(
    () => [
      {key: 'all', label: 'Show all', color: '#333'},
      ...lineKeys.map((k, i) => ({
        key: k,
        label: k.replace('Hectares', '').replace('Yield', ''),
        color: stroke(k, i),
      })),
    ],
    [lineKeys, activeLine],
  );

  /* ───────── render ───────── */
  return (
    <Box className="farm-profile-tab">
      {/* ------------ LEFT COLUMN (Farm details) ------------ */}
      <Paper className="farm-details-card" elevation={0}>
        <Box display="flex" justifyContent="space-between" mb={2}>
          <Typography className="farm-details-heading">Farm Profile</Typography>
          <MuiTooltip title="Edit Farm Profile">
            <IconButton size="small" onClick={handleEditFarm}>
              <EditIcon fontSize="inherit" />
            </IconButton>
          </MuiTooltip>
        </Box>

        {[
          ['Farm Description', farm?.description ?? 'None'],
          ['Farm Location', farm?.address ?? 'None'],
          ['Area Leased', fmtHectares(farm?.numberOfLeasedHectares)],
          ['Lease End', fmtLeaseEnd(farm?.leaseEndDate)],
          ['Area Owned', fmtHectares(farm?.ownedHectares)],
          ['Under Irrigation', fmtHectares(farm?.irrigatedHectares)],
          ['Dryland', fmtHectares(farm?.drylandHectares)],
        ].map(([label, val]) => (
          <Box className="detail-row" key={label as string}>
            <Typography className="detail-label">{label}</Typography>
            <Typography className="detail-value">{val}</Typography>
          </Box>
        ))}
      </Paper>

      {/* ------------ RIGHT COLUMN ------------ */}
      <Box className="right-section">
        {/* ───── Production History ───── */}
        <Paper className="production-history-card" elevation={0}>
          <Box className="ph-header">
            <Typography className="ph-title">Production History</Typography>
            <Box className="ph-toggle">
              {(['area', 'yield'] as const).map((t) => (
                <Box
                  key={t}
                  className={`toggle-option ${view === t ? 'selected' : ''}`}
                  onClick={() => setView(t)}
                >
                  {t === 'area' ? 'Area planted' : 'Yield per hectare'}
                </Box>
              ))}
            </Box>
          </Box>

          <Box className="ph-chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart margin={{top: 20, right: 20, left: 20, bottom: 20}}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="year"
                  tickFormatter={yearFormatter}
                  stroke="#267373"
                  allowDuplicatedCategory={false}
                />
                <YAxis
                  stroke="#267373"
                  label={{
                    value:
                      view === 'area' ? 'Area planted (ha)' : 'Yield (t/ha)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#267373',
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                {lineKeys.map((k, i) => {
                  const col = stroke(k, i);
                  const historic = chartData.filter(
                    (d) => d.year !== 2025 && d[k] != null,
                  );
                  const lastHistYear = Math.max(...historic.map((d) => d.year));
                  const lastHistPoint = historic.find(
                    (d) => d.year === lastHistYear,
                  );
                  const projected = chartData.filter(
                    (d) => d.year === 2025 && d[k] != null,
                  );
                  const projSeries =
                    lastHistPoint && projected.length
                      ? [lastHistPoint, ...projected]
                      : projected;

                  return (
                    <React.Fragment key={k}>
                      {historic.length > 0 && (
                        <ReLine
                          data={historic}
                          type="linear"
                          dataKey={k}
                          stroke={col}
                          dot={{r: 3}}
                        />
                      )}
                      {projSeries.length > 1 && (
                        <ReLine
                          data={projSeries}
                          type="linear"
                          dataKey={k}
                          stroke={col}
                          dot={{r: 3}}
                          strokeDasharray="4 4"
                          name={`${k} (proj)`}
                          legendType="none"
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </Box>

          <Box className="ph-legend">
            {legend.map((it) => {
              const active = activeLine === it.key;
              return (
                <Box
                  key={it.key}
                  className="legend-button"
                  onClick={() => setActiveLine(it.key as typeof activeLine)}
                  style={{
                    backgroundColor: active ? it.color : '#f2f2f2',
                    color: active ? '#fff' : '#000',
                  }}
                >
                  {it.label}
                </Box>
              );
            })}
          </Box>
        </Paper>

        {/* ───── Team ───── */}
        <Paper className="team-card" elevation={0}>
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Typography className="team-heading">TEAM</Typography>
            <MuiTooltip title="Edit Team">
              <IconButton size="small" onClick={handleEditTeam}>
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>
          <Box className="team-row">
            {uniqRoles.map((role) => (
              <Box className="team-column" key={role}>
                <Typography className="team-category">{role}</Typography>
                {membersByRole(role).map((m) => (
                  <Typography key={m.id} className="team-name">
                    {m.name}
                  </Typography>
                ))}
              </Box>
            ))}
          </Box>
        </Paper>

        {/* ───── Customers & Suppliers ───── */}
        <Paper className="customers-suppliers-card" elevation={0}>
          {/* Customers */}
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Typography className="cs-subheading">PRIMARY CUSTOMERS</Typography>
            <MuiTooltip title="Edit Primary Customers">
              <IconButton size="small" onClick={handleEditCustomers}>
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>
          <Box className="cs-list">
            {uniqCustomerIds.map((id) => (
              <Box key={id} className="cs-item">
                <Typography className="cs-name">
                  {customerById(id)?.name}
                </Typography>
                <Box className="cs-chips">
                  {cropsByCustomer(id).map((c) => (
                    <Box key={c.id} className="cs-chip">
                      <FontAwesomeIcon
                        icon={faLeafThin}
                        style={{fontSize: 14, marginRight: 4}}
                      />
                      {c.name}
                    </Box>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>

          <Divider className="cs-divider" />

          {/* Suppliers */}
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Typography className="cs-subheading">PRIMARY SUPPLIERS</Typography>
            <MuiTooltip title="Edit Primary Suppliers">
              <IconButton size="small" onClick={handleEditSuppliers}>
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>
          <Box className="cs-list">
            {supplierList.map((sup) => (
              <Box key={sup.id} className="cs-item">
                <Typography className="cs-name">{sup.name}</Typography>
                <Box className="cs-chips">
                  {sup.products.map((p) => (
                    <Box key={p.id} className="cs-chip">
                      <FontAwesomeIcon
                        icon={faLeafThin}
                        style={{fontSize: 14, marginRight: 4}}
                      />
                      {p.name}
                    </Box>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>

        {/* ───── Risks ───── */}
        <Paper className="top-risks-card" elevation={0}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography className="risks-col-heading">TOP RISKS</Typography>
            <MuiTooltip title="Edit Risks">
              <IconButton size="small" onClick={handleEditRisks}>
                <EditIcon fontSize="inherit" />
              </IconButton>
            </MuiTooltip>
          </Box>

          <Box className="risks-header">
            <Typography className="risks-col-heading">Description</Typography>
            <Typography className="risks-col-heading">
              Mitigation method
            </Typography>
          </Box>

          <Box className="risks-table">
            {uniqFarmRisk.map((r) => (
              <Box key={r.id} className="risk-row">
                <Box className="risk-col1">
                  <Box className="risk-chip">
                    <FontAwesomeIcon
                      icon={faLeafThin}
                      style={{fontSize: 14, marginRight: 4}}
                    />
                    {r.risk?.name}
                  </Box>
                </Box>
                <Box className="risk-col2">{r.problem}</Box>
                <Box className="risk-col3">{r.mitigation}</Box>
              </Box>
            ))}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default FarmProfileTab;
