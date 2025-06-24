/* Applications.tsx – FULL FILE (inline-pill status + filters + sorting incl. Date) */

import React, {useEffect, useMemo, useState} from 'react';
import {
  Box,
  Button,
  CircularProgress,
  InputBase,
  MenuItem,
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
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import ArrowDropDownIcon from '@material-ui/icons/ArrowDropDown';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faEye} from '@fortawesome/pro-regular-svg-icons';
import {Link} from 'react-router-dom';
import './Applications.scss';

import {IFdApplicationType} from 'constants/interfaces';
import {EApplicationStateType} from 'constants/index';
import {
  apiGetAllFdApplications,
  apiUpdateFdApplicationState,
} from 'constants/Api';
import {_TotalFundingAsk, formatDate} from 'constants/index';

/* ---------- helper colours ---------- */
const colourForPct = (p: number) =>
  p < 50 ? '#D32F2F' : p < 75 ? '#F57C00' : '#388E3C';

/* ---------- status palette ---------- */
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
  TERM_SHEET_SIGNATURE: {
    label: 'Term-Sheet Signature',
    colour: '#F57C00',
  },
  PENDING_PAYOUT: {label: 'Pending Payout', colour: '#388E3C'},
  FINAL_STAGE: {label: 'Finalised', colour: '#388E3C'},
  DECLINED: {label: 'Declined', colour: '#D32F2F'},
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
  const [, setLoading] = useState(true);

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

  /* sorting */
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDirState>('asc');

  /* initial load */
  useEffect(() => {
    setLoading(true);
    apiGetAllFdApplications()
      .then(setApps)
      .finally(() => setLoading(false));
  }, []);

  /* unique crop list */
  const cropOptions = useMemo(() => {
    const set = new Set<string>();
    apps.forEach((a) =>
      a.productionPlans?.forEach((p) => p.crop?.name && set.add(p.crop.name)),
    );
    return Array.from(set).sort();
  }, [apps]);

  /* helpers */
  const farmer = (a: IFdApplicationType) =>
    a.applyingUser ? `${a.applyingUser.name} ${a.applyingUser.surname}` : '';
  const hectares = (a: IFdApplicationType) =>
    (a.farm?.ownedHectares || 0) + (a.farm?.numberOfLeasedHectares || 0);
  const cropList = (a: IFdApplicationType) =>
    (a.productionPlans || []).map((p) => p.crop?.name).join(', ');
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

      {/* table */}
      <TableContainer component={Paper} className="table-container">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell
                style={{cursor: 'pointer'}}
                onClick={() => toggleSort('date')}
              >
                Date{arrow('date')}
              </TableCell>
              <TableCell>Farm</TableCell>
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
              <TableCell
                style={{cursor: 'pointer'}}
                onClick={() => toggleSort('done')}
              >
                Done&nbsp;%{arrow('done')}
              </TableCell>
              <TableCell
                style={{cursor: 'pointer'}}
                onClick={() => toggleSort('out')}
              >
                Outstanding{arrow('out')}
              </TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.map((a) => {
              const pct = donePct(a);
              const out = outstanding(a);

              return (
                <TableRow key={a.id}>
                  <TableCell>{formatDate(a.createdAt, 'YYYY-MM-DD')}</TableCell>
                  <TableCell>{a.farm?.name}</TableCell>
                  <TableCell>{farmer(a)}</TableCell>
                  <TableCell>
                    {_TotalFundingAsk(a).replace(/ /g, '\u00A0')}
                  </TableCell>
                  <TableCell>{a.applyingUser?.creditScore}</TableCell>
                  <TableCell>{hectares(a)}</TableCell>
                  <TableCell>{cropList(a)}</TableCell>
                  <TableCell>
                    <StatusDropdown
                      appId={a.id!}
                      value={a.applicationState as EApplicationStateType}
                    />
                  </TableCell>
                  <TableCell
                    style={{color: colourForPct(pct), fontWeight: 600}}
                  >
                    {pct.toFixed(0)}%
                  </TableCell>
                  <TableCell>{out}</TableCell>
                  <TableCell>
                    <Button
                      className="table-action-button"
                      size="small"
                      component={Link}
                      to={{
                        pathname: `/applications/${a.id}`,
                        state: {origin: 'applications'},
                      }}
                    >
                      <FontAwesomeIcon icon={faEye} />
                      &nbsp;See&nbsp;More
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
