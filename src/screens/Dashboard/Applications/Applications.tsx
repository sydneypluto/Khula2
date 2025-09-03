/* Applications.tsx – FULL FILE (inline-pill status + filters + sorting incl. Date) */

import React, {useEffect, useMemo, useState} from 'react';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputBase,
  MenuItem,
  Popover,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Avatar,
  Tooltip,
  LinearProgress,
} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import Skeleton from '@material-ui/lab/Skeleton';
import SearchIcon from '@material-ui/icons/Search';
import ArrowDropDownIcon from '@material-ui/icons/ArrowDropDown';
import VisibilityIcon from '@material-ui/icons/Visibility';
// import {Link} from 'react-router-dom';
import './Applications.scss';
import EditIcon from '@material-ui/icons/Edit';
// import {useHistory} from 'react-router-dom';
import NavigationService from 'services/NavigationService';

import {
  IFdApplicationType,
  ISupplierUserProfile,
  IApplicationOwnershipType,
} from 'constants/interfaces';
import {EApplicationStateType} from 'constants/index';
import {
  apiGetAllFdApplications,
  apiUpdateFdApplicationState,
  apiGetTeam,
  apiCreateOrUpdateFDApplicationOwnership,
} from 'constants/Api';
import {_TotalFundingAsk, formatDate} from 'constants/index';

/* ---------- helper colours ---------- */
// const colourForPct = (p: number) =>
//   p < 50 ? '#D32F2F' : p < 75 ? '#F57C00' : '#388E3C';

/* ---------- status palette ---------- */
const STATUS_META: Record<
  EApplicationStateType,
  {label: string; colour: string}
> = {
  IN_PROGRESS: {label: 'In Progress', colour: '#5B8ED9'},
  PENDING_REVIEW: {label: 'Pending Review', colour: '#5B8ED9'},
  IN_REVIEW: {label: 'In Review', colour: '#5B8ED9'},
  SUBMITTED_TO_CREDIT: {label: 'Submitted to Credit', colour: '#F1A24A'},
  PENDING_SIGNATURES: {label: 'Pending Signatures', colour: '#F1A24A'},
  CONDITION_PRECEDENT: {label: 'Conditions Precedent', colour: '#F1A24A'},
  TERM_SHEET_SIGNATURE: {
    label: 'Term-Sheet Signature',
    colour: '#F1A24A',
  },
  PENDING_PAYOUT: {label: 'Pending Payout', colour: '#67B67A'},
  FINAL_STAGE: {label: 'Finalised', colour: '#67B67A'},
  DECLINED: {label: 'Declined', colour: '#E57373'},
};

/* ---------- compact chevron ---------- */
const SmallArrow = (p: any) => (
  <ArrowDropDownIcon {...p} style={{fontSize: 18}} />
);

/* ---------- numeric helpers ---------- */
const numericAsk = (a: IFdApplicationType) =>
  a.fundingAsk?.fundingRequestCosts?.reduce((s, c) => s + (c.cost || 0), 0) ??
  0;

/* ---------- in-table status dropdown ---------- */
type StatusProps = {appId: string; value: EApplicationStateType};

const StatusDropdown: React.FC<StatusProps> = ({appId, value}) => {
  const [state, setState] = useState(value);
  const [busy, setBusy] = useState(false);
  const meta = STATUS_META[state];

  const handleChange = async (e: React.ChangeEvent<{value: unknown}>) => {
    const next = e.target.value as EApplicationStateType;
    if (next === state) return;
    const prev = state;
    setState(next);
    setBusy(true);
    try {
      await apiUpdateFdApplicationState(appId, next);
    } catch (err) {
      console.error('status update failed', err);
      setState(prev);
      alert('Unable to update status, please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box position="relative" display="inline-block">
      <Select
        value={state}
        onChange={handleChange}
        IconComponent={SmallArrow}
        variant="outlined"
        disabled={busy}
        MenuProps={{
          anchorOrigin: {vertical: 'bottom', horizontal: 'center'},
        }}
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
        {Object.values(EApplicationStateType).map((s) => (
          <MenuItem key={s} value={s} style={{fontSize: 12}}>
            {STATUS_META[s].label}
          </MenuItem>
        ))}
      </Select>
      {busy && (
        <CircularProgress
          size={14}
          thickness={5}
          style={{position: 'absolute', top: 6, right: 6, color: '#fff'}}
        />
      )}
    </Box>
  );
};

/* ---------- ownership + progress cells ---------- */
const getInitials = (name?: string, surname?: string) => {
  const n = (name || '').trim();
  const s = (surname || '').trim();
  const a = n ? n[0] : '';
  const b = s ? s[0] : '';
  return (a + b || '').toUpperCase();
};

type OwnershipCellProps = {
  appId: string;
  ownerId?: string;
  reportingToId?: string;
  team: ISupplierUserProfile[];
  saving: boolean;
  onChange: (ownerId: string, reportingToId: string) => void;
  onSave: (ownerId: string, reportingToId: string) => Promise<void>;
};

const OwnershipCell: React.FC<OwnershipCellProps> = ({
  appId,
  ownerId = '',
  reportingToId = '',
  team,
  saving,
  onChange,
  onSave,
}) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [localOwner, setLocalOwner] = useState(ownerId);
  const [localReportTo, setLocalReportTo] = useState(reportingToId);

  const findUser = (id?: string) =>
    team.find((t) => String(t.id) === String(id));
  const owner = findUser(ownerId);
  const reporter = findUser(reportingToId);

  const open = Boolean(anchor);

  const handleSave = async () => {
    if (!localOwner || !localReportTo) return;
    onChange(localOwner, localReportTo);
    await onSave(localOwner, localReportTo);
    setAnchor(null);
  };

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      style={{gap: 8}}
    >
      <Box
        display="flex"
        flexDirection="column"
        style={{gap: 4, minWidth: 220}}
      >
        <Box display="flex" alignItems="center" style={{gap: 8}}>
          <Avatar src={owner?.pictureUrl} style={{width: 24, height: 24}}>
            {getInitials(owner?.name, owner?.surname)}
          </Avatar>
          <Tooltip
            title={owner ? `${owner.name} ${owner.surname}` : 'Select owner'}
          >
            <Typography noWrap style={{fontSize: 12, maxWidth: 180}}>
              {owner ? `${owner.name} ${owner.surname}` : 'Owner — not set'}
            </Typography>
          </Tooltip>
        </Box>
        <Box display="flex" alignItems="center" style={{gap: 8}}>
          <Avatar src={reporter?.pictureUrl} style={{width: 24, height: 24}}>
            {getInitials(reporter?.name, reporter?.surname)}
          </Avatar>
          <Tooltip
            title={
              reporter
                ? `${reporter.name} ${reporter.surname}`
                : 'Select reporting to'
            }
          >
            <Typography noWrap style={{fontSize: 12, maxWidth: 180}}>
              {reporter
                ? `${reporter.name} ${reporter.surname}`
                : 'Reporting to — not set'}
            </Typography>
          </Tooltip>
        </Box>
      </Box>
      <Box display="flex" alignItems="center" style={{gap: 6}}>
        {saving && <CircularProgress size={14} thickness={5} />}
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            setAnchor(e.currentTarget);
          }}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      </Box>
      <Popover
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{vertical: 'bottom', horizontal: 'left'}}
      >
        <Box
          p={2}
          display="grid"
          gridGap={8}
          width={280}
          onClick={(e) => e.stopPropagation()}
        >
          <Select
            value={localOwner}
            onChange={(e) => setLocalOwner(String((e.target as any).value))}
            displayEmpty
            variant="outlined"
          >
            <MenuItem value="">
              <em>Select owner</em>
            </MenuItem>
            {team.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                {u.name} {u.surname}
              </MenuItem>
            ))}
          </Select>
          <Select
            value={localReportTo}
            onChange={(e) => setLocalReportTo(String((e.target as any).value))}
            displayEmpty
            variant="outlined"
          >
            <MenuItem value="">
              <em>Reporting to</em>
            </MenuItem>
            {team.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                {u.name} {u.surname}
              </MenuItem>
            ))}
          </Select>
          <Box display="flex" justifyContent="flex-end" style={{gap: 8}}>
            <Button size="small" onClick={() => setAnchor(null)}>
              Cancel
            </Button>
            <Button
              size="small"
              color="primary"
              variant="contained"
              onClick={handleSave}
            >
              Save
            </Button>
          </Box>
        </Box>
      </Popover>
    </Box>
  );
};

const ProgressCell = ({pct, out}: {pct: number; out: number}) => (
  <Box minWidth={160} style={{paddingTop: 4, paddingBottom: 4}}>
    <Box
      display="flex"
      justifyContent="space-between"
      style={{fontSize: 12, marginBottom: 4}}
    >
      <Typography variant="caption">{pct.toFixed(0)}%</Typography>
      <Typography variant="caption">{out} out</Typography>
    </Box>
    <LinearProgress
      variant="determinate"
      value={Math.max(0, Math.min(100, pct))}
    />
  </Box>
);

/* ---- sort helpers ---- */
type SortKey = '' | 'date' | 'ask' | 'score' | 'ha' | 'done' | 'out';
type SortDir = 'asc' | 'desc';
type SortDirState = '' | SortDir; // can hold ''

const nextDir: Record<SortDirState, SortDirState> = {
  '': 'asc',
  asc: 'desc',
  desc: '',
};

/* ---------- main list component ---------- */
const Applications = () => {
  /* raw data */
  const [apps, setApps] = useState<IFdApplicationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [team, setTeam] = useState<ISupplierUserProfile[]>([]);

  /* ownership selections per application */
  const [ownerMap, setOwnerMap] = useState<Record<string, string>>({});
  const [reportingMap, setReportingMap] = useState<Record<string, string>>({});
  const [savingMap, setSavingMap] = useState<Record<string, boolean>>({});

  /* search + filters */
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState<'ALL' | EApplicationStateType>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [askMin, setAskMin] = useState<number | ''>('');
  const [askMax, setAskMax] = useState<number | ''>('');
  const [scoreMin, setScoreMin] = useState<number | ''>('');
  const [scoreMax, setScoreMax] = useState<number | ''>('');
  const [cropF, setCropF] = useState<'ALL' | string>('ALL');
  const [provinceF, setProvinceF] = useState<'ALL' | string>('ALL');
  const [ownerF, setOwnerF] = useState<'ALL' | string>('ALL');
  const [reportingF, setReportingF] = useState<'ALL' | string>('ALL');
  // const [ownersF, setOwnersF] = useState<string[]>([]);
  // const [reportersF, setReportersF] = useState<string[]>([]);
  // const [showMore, setShowMore] = useState(false);

  /* sorting */
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDirState>('desc');

  /* initial load */
  useEffect(() => {
    setLoading(true);
    apiGetAllFdApplications()
      .then(setApps)
      .finally(() => setLoading(false));
  }, []);

  /* team list for dropdowns */
  useEffect(() => {
    apiGetTeam()
      .then(setTeam)
      .catch((err) => console.error('Failed to load team', err));
  }, []);

  /* unique crop list */
  const cropOptions = useMemo(() => {
    const set = new Set<string>();
    apps.forEach((a) =>
      a.productionPlans?.forEach((p) => p.crop?.name && set.add(p.crop.name)),
    );
    return Array.from(set).sort();
  }, [apps]);

  /* unique province list */
  const provinceOptions = useMemo(() => {
    const set = new Set<string>();
    apps.forEach((a) => {
      const prov = a.farm?.province;
      if (prov) set.add(prov);
    });
    return Array.from(set).sort();
  }, [apps]);

  /* ownership filter options (only current/latest assignments) */
  const ownerOptions = useMemo(() => {
    const map = new Map<string, ISupplierUserProfile>();
    apps.forEach((a) => {
      const latest = getLatestOwnership(a);
      const u = latest?.owner as ISupplierUserProfile | undefined;
      if (u?.id) map.set(String(u.id), u);
    });
    return Array.from(map.values()).sort((a, b) =>
      `${a.name} ${a.surname}`.localeCompare(`${b.name} ${b.surname}`),
    );
  }, [apps]);

  const reportingOptions = useMemo(() => {
    const map = new Map<string, ISupplierUserProfile>();
    apps.forEach((a) => {
      const latest = getLatestOwnership(a);
      const u = latest?.reportingTo as ISupplierUserProfile | undefined;
      if (u?.id) map.set(String(u.id), u);
    });
    return Array.from(map.values()).sort((a, b) =>
      `${a.name} ${a.surname}`.localeCompare(`${b.name} ${b.surname}`),
    );
  }, [apps]);

  /* helpers */
  const truncate = (s: string, n = 15) =>
    s && s.length > n ? `${s.slice(0, n)}…` : s;
  const farmer = (a: IFdApplicationType) => {
    const full = a.applyingUser
      ? `${a.applyingUser.name} ${a.applyingUser.surname}`
      : '';
    return truncate(full);
  };
  const hectares = (a: IFdApplicationType) =>
    (a.farm?.ownedHectares || 0) + (a.farm?.numberOfLeasedHectares || 0);
  const cropList = (a: IFdApplicationType) =>
    (a.productionPlans || [])
      .map((p) => p.crop?.name)
      .filter(Boolean)
      .join(', ');
  function getLatestOwnership(
    a: IFdApplicationType,
  ): IApplicationOwnershipType | undefined {
    const list = a.applicationOwnerships || [];
    if (!list.length) return undefined;
    return list.reduce((latest, cur) => {
      const prevTs = new Date(latest.updatedAt || latest.createdAt).getTime();
      const curTs = new Date(cur.updatedAt || cur.createdAt).getTime();
      return curTs > prevTs ? (cur as any) : (latest as any);
    });
  }
  const donePct = (a: IFdApplicationType) =>
    a.completedSectionsPercentage ?? a.progress ?? 0;
  const outstanding = (a: IFdApplicationType) =>
    a.incompleteSections?.length ?? 0;

  /* filter then sort */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();

    const base = apps.filter((a) => {
      if (
        q &&
        !(a.farm?.name || '').toLowerCase().includes(q) &&
        !farmer(a).toLowerCase().includes(q) &&
        !STATUS_META[a.applicationState].label.toLowerCase().includes(q)
      )
        return false;

      if (statusF !== 'ALL' && a.applicationState !== statusF) return false;

      if (
        cropF !== 'ALL' &&
        !a.productionPlans?.some((p) => p.crop?.name === cropF)
      )
        return false;

      if (provinceF !== 'ALL' && (a.farm?.province || '') !== provinceF)
        return false;

      if (
        ownerF !== 'ALL' &&
        !a.applicationOwnerships?.some(
          (o) => String(o.ownerId ?? o.owner?.id) === String(ownerF),
        )
      )
        return false;

      if (
        reportingF !== 'ALL' &&
        !a.applicationOwnerships?.some(
          (o) =>
            String((o as any).reportingToId ?? (o as any).reportingTo?.id) ===
            String(reportingF),
        )
      )
        return false;

      const created = new Date(a.createdAt);
      if (dateFrom && created < new Date(dateFrom)) return false;
      if (dateTo && created > new Date(dateTo)) return false;

      const ask = numericAsk(a);
      if (askMin !== '' && ask < askMin) return false;
      if (askMax !== '' && ask > askMax) return false;

      const score = a.applyingUser?.creditScore ?? 0;
      if (scoreMin !== '' && score < scoreMin) return false;
      if (scoreMax !== '' && score > scoreMax) return false;

      return true;
    });

    if (!sortKey) return base;

    const factor = sortDir === 'asc' ? 1 : -1;

    return [...base].sort((a, b) => {
      const vA =
        sortKey === 'date'
          ? new Date(a.createdAt).getTime()
          : sortKey === 'ask'
          ? numericAsk(a)
          : sortKey === 'score'
          ? a.applyingUser?.creditScore ?? 0
          : sortKey === 'ha'
          ? hectares(a)
          : sortKey === 'done'
          ? donePct(a)
          : outstanding(a);

      const vB =
        sortKey === 'date'
          ? new Date(b.createdAt).getTime()
          : sortKey === 'ask'
          ? numericAsk(b)
          : sortKey === 'score'
          ? b.applyingUser?.creditScore ?? 0
          : sortKey === 'ha'
          ? hectares(b)
          : sortKey === 'done'
          ? donePct(b)
          : outstanding(b);

      return (vA - vB) * factor;
    });
  }, [
    apps,
    search,
    statusF,
    cropF,
    provinceF,
    ownerF,
    reportingF,
    dateFrom,
    dateTo,
    askMin,
    askMax,
    scoreMin,
    scoreMax,
    sortKey,
    sortDir,
  ]);

  /* header click */
  const toggleSort = (key: SortKey) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir('asc');
    } else {
      const next = nextDir[sortDir];
      setSortDir(next);
      if (next === '') setSortKey('');
    }
  };

  const arrow = (key: SortKey) =>
    sortKey !== key
      ? ''
      : sortDir === 'asc'
      ? ' ▲'
      : sortDir === 'desc'
      ? ' ▼'
      : '';

  /* UI */
  return (
    <Box className="applications-container table-screen">
      <Typography variant="h4" className="page-title">
        Funding Applications
      </Typography>
      <Typography variant="body1" className="page-subtitle">
        List of farmers who have applied for funding
      </Typography>

      {/* search */}
      <Box className="search-row">
        <Paper component="form" className="search-paper">
          <SearchIcon className="search-icon" />
          <InputBase
            placeholder="Search farms, farmers, or statuses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </Paper>
      </Box>

      {/* filter bar */}
      <Box
        className="filter-row"
        display="flex"
        flexWrap="wrap"
        style={{gap: 12, marginBottom: 12}}
      >
        {/* status */}
        <Select
          value={statusF}
          onChange={(e) => setStatusF(e.target.value as any)}
          variant="outlined"
          style={{height: 36, fontSize: 13, minWidth: 180}}
        >
          <MenuItem value="ALL">All statuses</MenuItem>
          {Object.values(EApplicationStateType).map((s) => (
            <MenuItem key={s} value={s}>
              {STATUS_META[s].label}
            </MenuItem>
          ))}
        </Select>

        {/* crop */}
        <Select
          value={cropF}
          onChange={(e) => setCropF(e.target.value as any)}
          variant="outlined"
          style={{height: 36, fontSize: 13, minWidth: 160}}
        >
          <MenuItem value="ALL">All crops</MenuItem>
          {cropOptions.map((c) => (
            <MenuItem key={c} value={c}>
              {c}
            </MenuItem>
          ))}
        </Select>

        {/* province */}
        <Select
          value={provinceF}
          onChange={(e) => setProvinceF(e.target.value as any)}
          variant="outlined"
          style={{height: 36, fontSize: 13, minWidth: 160}}
        >
          <MenuItem value="ALL">All provinces</MenuItem>
          {provinceOptions.map((p) => (
            <MenuItem key={p} value={p}>
              {p}
            </MenuItem>
          ))}
        </Select>

        {/* owner filter (only users assigned as owners) */}
        <Autocomplete
          options={ownerOptions}
          getOptionLabel={(u) => `${u.name} ${u.surname}`}
          value={
            ownerF === 'ALL'
              ? null
              : ownerOptions.find((u) => String(u.id) === String(ownerF)) ||
                null
          }
          onChange={(_, val) => setOwnerF(val ? String(val.id) : 'ALL')}
          renderOption={(u) => (
            <Box display="flex" alignItems="center" style={{gap: 8}}>
              <Avatar src={u.pictureUrl} style={{width: 24, height: 24}}>
                {getInitials(u.name, u.surname)}
              </Avatar>
              {u.name} {u.surname}
            </Box>
          )}
          style={{width: 200}}
          renderInput={(params) => (
            <TextField
              {...params}
              variant="outlined"
              size="small"
              label="All owners"
            />
          )}
        />

        {/* reporting-to filter (only users assigned as reporting) */}
        <Autocomplete
          options={reportingOptions}
          getOptionLabel={(u) => `${u.name} ${u.surname}`}
          value={
            reportingF === 'ALL'
              ? null
              : reportingOptions.find(
                  (u) => String(u.id) === String(reportingF),
                ) || null
          }
          onChange={(_, val) => setReportingF(val ? String(val.id) : 'ALL')}
          renderOption={(u) => (
            <Box display="flex" alignItems="center" style={{gap: 8}}>
              <Avatar src={u.pictureUrl} style={{width: 24, height: 24}}>
                {getInitials(u.name, u.surname)}
              </Avatar>
              {u.name} {u.surname}
            </Box>
          )}
          style={{width: 220}}
          renderInput={(params) => (
            <TextField
              {...params}
              variant="outlined"
              size="small"
              label="All reporting to"
            />
          )}
        />

        {/* dates */}
        <TextField
          type="date"
          label="From"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          InputLabelProps={{shrink: true}}
          variant="outlined"
          size="small"
        />
        <TextField
          type="date"
          label="To"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          InputLabelProps={{shrink: true}}
          variant="outlined"
          size="small"
        />

        {/* ask range */}
        <TextField
          label="Ask min (R)"
          type="number"
          value={askMin}
          onChange={(e) =>
            setAskMin(e.target.value === '' ? '' : Number(e.target.value))
          }
          variant="outlined"
          size="small"
          style={{width: 120}}
        />
        <TextField
          label="Ask max (R)"
          type="number"
          value={askMax}
          onChange={(e) =>
            setAskMax(e.target.value === '' ? '' : Number(e.target.value))
          }
          variant="outlined"
          size="small"
          style={{width: 120}}
        />

        {/* credit score range */}
        <TextField
          label="Score ≥"
          type="number"
          value={scoreMin}
          onChange={(e) =>
            setScoreMin(e.target.value === '' ? '' : Number(e.target.value))
          }
          variant="outlined"
          size="small"
          style={{width: 100}}
        />
        <TextField
          label="Score ≤"
          type="number"
          value={scoreMax}
          onChange={(e) =>
            setScoreMax(e.target.value === '' ? '' : Number(e.target.value))
          }
          variant="outlined"
          size="small"
          style={{width: 100}}
        />
      </Box>

      {/* legacy filter bar removed in favor of new toolbar */}

      {/* table */}
      <TableContainer component={Paper} className="table-container">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell
                style={{
                  cursor: 'pointer',
                  position: 'sticky',
                  left: 0,
                  background: '#fff',
                  zIndex: 2,
                  width: 110,
                  minWidth: 110,
                }}
                onClick={() => toggleSort('date')}
              >
                Date{arrow('date')}
              </TableCell>
              <TableCell
                style={{
                  position: 'sticky',
                  left: 110,
                  background: '#fff',
                  zIndex: 2,
                  width: 180,
                  minWidth: 180,
                }}
              >
                Farm
              </TableCell>
              <TableCell>Province</TableCell>
              <TableCell>Applicant</TableCell>

              {/* sortable headers */}
              <TableCell
                style={{cursor: 'pointer'}}
                onClick={() => toggleSort('ask')}
              >
                Ask&nbsp;(R){arrow('ask')}
              </TableCell>
              <TableCell
                style={{cursor: 'pointer'}}
                onClick={() => toggleSort('score')}
              >
                Score{arrow('score')}
              </TableCell>
              <TableCell
                style={{cursor: 'pointer'}}
                onClick={() => toggleSort('ha')}
              >
                Ha{arrow('ha')}
              </TableCell>
              <TableCell>Crops</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Extreme Ownership</TableCell>
              <TableCell
                style={{cursor: 'pointer'}}
                onClick={() => toggleSort('done')}
              >
                Progress{arrow('done')}
              </TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading &&
              Array.from({length: 8}).map((_, i) => (
                <TableRow key={`sk-${i}`}>
                  <TableCell>
                    <Skeleton variant="text" width={80} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={140} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={100} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={140} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={110} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={60} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={60} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="text" width={180} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="rect" width={130} height={24} />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" style={{gap: 8}}>
                      <Skeleton variant="circle" width={24} height={24} />
                      <Skeleton variant="text" width={160} />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="rect" width={160} height={10} />
                  </TableCell>
                  <TableCell>
                    <Skeleton variant="rect" width={32} height={24} />
                  </TableCell>
                </TableRow>
              ))}
            {!loading &&
              filtered.map((a) => {
                const pct = donePct(a);
                const out = outstanding(a);

                return (
                  <TableRow
                    key={a.id}
                    className="clickable-row"
                    hover
                    onClick={() => {
                      NavigationService.navigate(`/applications/${a.id}`);
                    }}
                  >
                    <TableCell
                      style={{
                        position: 'sticky',
                        left: 0,
                        background: '#fff',
                        zIndex: 1,
                        width: 110,
                        minWidth: 110,
                      }}
                    >
                      {formatDate(a.createdAt, 'YYYY-MM-DD')}
                    </TableCell>
                    <TableCell
                      style={{
                        position: 'sticky',
                        left: 110,
                        background: '#fff',
                        zIndex: 1,
                        width: 180,
                        minWidth: 180,
                      }}
                    >
                      <Tooltip title={a.farm?.name || ''}>
                        <Typography noWrap variant="inherit">
                          {a.farm?.name}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={a.farm?.province || ''}>
                        <Typography noWrap variant="inherit">
                          {a.farm?.province || ''}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={farmer(a)}>
                        <Typography noWrap variant="inherit">
                          {farmer(a)}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      {_TotalFundingAsk(a).replace(/ /g, '\u00A0')}
                    </TableCell>
                    <TableCell>{a.applyingUser?.creditScore}</TableCell>
                    <TableCell>{hectares(a)}</TableCell>
                    <TableCell>
                      <Tooltip title={cropList(a)}>
                        <Typography noWrap variant="inherit">
                          {truncate(cropList(a))}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <StatusDropdown
                        appId={a.id!}
                        value={a.applicationState as EApplicationStateType}
                      />
                    </TableCell>
                    {/* Ownership */}
                    <TableCell>
                      {(() => {
                        const latest = getLatestOwnership(a);
                        return (
                          <OwnershipCell
                            appId={a.id!}
                            ownerId={ownerMap[a.id] || latest?.ownerId}
                            reportingToId={
                              reportingMap[a.id] || latest?.reportingToId
                            }
                            team={team}
                            saving={!!savingMap[a.id]}
                            onChange={(ownerId, reportingToId) => {
                              setOwnerMap((m) => ({...m, [a.id]: ownerId}));
                              setReportingMap((m) => ({
                                ...m,
                                [a.id]: reportingToId,
                              }));
                            }}
                            onSave={async (ownerId, reportingToId) => {
                              setSavingMap((s) => ({...s, [a.id]: true}));
                              try {
                                await apiCreateOrUpdateFDApplicationOwnership({
                                  applicationId: a.id!,
                                  ownerId,
                                  reportingToId,
                                });
                              } finally {
                                setSavingMap((s) => ({...s, [a.id]: false}));
                              }
                            }}
                          />
                        );
                      })()}
                    </TableCell>
                    {/* Progress */}
                    <TableCell>
                      <ProgressCell pct={pct} out={out} />
                    </TableCell>
                    <TableCell>
                      <Button
                        className="table-action-button"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          NavigationService.navigate(`/applications/${a.id}`);
                        }}
                      >
                        <VisibilityIcon style={{fontSize: 16}} />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Applications;
