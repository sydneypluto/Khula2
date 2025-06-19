import React, {useEffect, useState} from 'react';
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  InputBase,
} from '@material-ui/core';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faEye} from '@fortawesome/pro-regular-svg-icons';
import SearchIcon from '@material-ui/icons/Search';
import {Link} from 'react-router-dom';
import './Applications.scss';

import {IFdApplicationType} from 'constants/interfaces';
import {apiGetAllFdApplications} from 'constants/Api';
import {_TotalFundingAsk, formatDate} from 'constants/index';

const colourForPct = (pct: number): string => {
  if (pct < 50) return '#D32F2F'; // red
  if (pct < 75) return '#F57C00'; // orange
  return '#388E3C'; // green
};

const Applications = () => {
  const [search, setSearch] = useState('');
  const [, setLoading] = useState(true); // eslint-friendly
  const [applications, setApplications] = useState<IFdApplicationType[]>([]);

  /* ───────────────── fetch list ───────────────── */
  useEffect(() => {
    setLoading(true);
    apiGetAllFdApplications()
      .then(setApplications)
      .catch((err) => {
        alert('Unable to load applications right now. Please try again later.');
        console.error('Failed to get applications', err);
      })
      .finally(() => setLoading(false));
  }, []);

  /* ───────────────── helpers ──────────────────── */
  const farmerName = (a: IFdApplicationType) =>
    a.applyingUser ? `${a.applyingUser.name} ${a.applyingUser.surname}` : '';

  const totalHectares = (a: IFdApplicationType) =>
    (a.farm?.ownedHectares || 0) + (a.farm?.numberOfLeasedHectares || 0);

  const crops = (a: IFdApplicationType) =>
    (a.productionPlans || []).map((p) => p.crop?.name).join(', ');

  /* ───────────────── filter ───────────────────── */
  const filtered = applications.filter((a) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (a.farm?.name || '').toLowerCase().includes(q) ||
      farmerName(a).toLowerCase().includes(q) ||
      a.applicationState.toLowerCase().includes(q)
    );
  });

  /* ───────────────── render ───────────────────── */
  return (
    <Box className="applications-container table-screen">
      <Typography variant="h4" className="page-title">
        Funding Applications
      </Typography>
      <Typography variant="body1" className="page-subtitle">
        List of farmers who have applied for funding
      </Typography>

      {/* search bar */}
      <Box className="search-row">
        <Paper component="form" className="search-paper">
          <SearchIcon className="search-icon" />
          <InputBase
            placeholder="Search farms, farmers, or statuses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
            inputProps={{'aria-label': 'search funding applications'}}
          />
        </Paper>
      </Box>

      {/* table */}
      <TableContainer component={Paper} className="table-container">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Farm</TableCell>
              <TableCell>Applicant</TableCell>
              <TableCell>Ask&nbsp;(R)</TableCell>
              <TableCell>Score</TableCell>
              <TableCell>Ha</TableCell>
              <TableCell>Crops</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Done&nbsp;%</TableCell>
              <TableCell>Outstanding</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.map((a) => {
              const pct = a.completedSectionsPercentage ?? a.progress ?? 0;
              const outstanding = a.incompleteSections?.length ?? 0;

              return (
                <TableRow key={a.id}>
                  <TableCell>{formatDate(a.createdAt, 'YYYY-MM-DD')}</TableCell>
                  <TableCell>{a.farm?.name}</TableCell>
                  <TableCell>{farmerName(a)}</TableCell>
                  <TableCell>
                    {_TotalFundingAsk(a).replace(/ /g, '\u00A0')}
                  </TableCell>
                  <TableCell>{a.applyingUser?.creditScore}</TableCell>
                  <TableCell>{totalHectares(a)}</TableCell>
                  <TableCell>{crops(a)}</TableCell>
                  <TableCell>{a.applicationState}</TableCell>

                  {/* percentage complete */}
                  <TableCell
                    style={{color: colourForPct(pct), fontWeight: 600}}
                  >
                    {pct.toFixed(0)}%
                  </TableCell>

                  {/* outstanding items */}
                  <TableCell>{outstanding}</TableCell>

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
                      See&nbsp;More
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
