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

const Applications = () => {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<IFdApplicationType[]>([]);

  useEffect(() => {
    setLoading(true);
    console.log(loading); // todo remove loading
    apiGetAllFdApplications()
      .then(setApplications)
      .catch((err) => {
        alert(
          'Unable to load applications at the moment. Please try again later',
        );
        console.error('Failed to get applications', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const farmerName = (application: IFdApplicationType) =>
    application.applyingUser
      ? application.applyingUser?.name + ' ' + application.applyingUser?.surname
      : '';

  const totalHectares = (application: IFdApplicationType) =>
    !application.farm
      ? 0
      : (application.farm.ownedHectares || 0) +
        (application.farm.numberOfLeasedHectares || 0);

  const getCrops = (application: IFdApplicationType) => {
    if (!application.productionPlans) return '';
    return application.productionPlans
      .map((plan) => plan.crop?.name)
      .join(', ');
  };

  const filteredData = applications.filter((application) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      application.farm?.name.toLowerCase().includes(searchLower) ||
      farmerName(application).toLowerCase().includes(searchLower) ||
      application.applicationState.toLowerCase().includes(searchLower)
    );
  });

  return (
    <Box className="applications-container table-screen">
      <Typography variant="h4" className="page-title">
        Funding Applications
      </Typography>
      <Typography variant="body1" className="page-subtitle">
        List of farmers who have applied for funding
      </Typography>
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
        <Box className="actions-right">
          {/* <Button variant="outlined" className="filter-button">*/}
          {/*  Filter*/}
          {/* </Button>*/}
          {/* <Button variant="contained" className="create-application-button">*/}
          {/*  Create New Application*/}
          {/* </Button>*/}
        </Box>
      </Box>
      <TableContainer component={Paper} className="table-container">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Farm Name</TableCell>
              <TableCell>Applicant Name</TableCell>
              <TableCell>Funding Ask Amount</TableCell>
              <TableCell>Credit Score</TableCell>
              <TableCell>Hectares</TableCell>
              <TableCell>Crops</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Completed</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredData.map((application) => (
              <TableRow key={application.id}>
                <TableCell>
                  {formatDate(application.createdAt, 'YYYY-MM-DD')}
                </TableCell>
                <TableCell>{application.farm?.name}</TableCell>
                <TableCell>{farmerName(application)}</TableCell>
                <TableCell>
                  {/* no line break*/}
                  {_TotalFundingAsk(application).replace(/ /g, '\u00A0')}
                </TableCell>
                <TableCell>{application.applyingUser?.creditScore}</TableCell>
                <TableCell>{totalHectares(application)}</TableCell>
                <TableCell>{getCrops(application)}</TableCell>
                <TableCell>{application.applicationState}</TableCell>
                <TableCell>{application.completed ? 'Yes' : 'No'}</TableCell>
                <TableCell>
                  <Button
                    className="table-action-button"
                    size="small"
                    component={Link}
                    to={{
                      pathname: `/applications/${application.id}`,
                      state: {origin: 'applications'},
                    }}
                  >
                    <FontAwesomeIcon icon={faEye} />
                    See&nbsp;More
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Applications;
