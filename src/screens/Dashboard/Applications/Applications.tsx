import React, {useState} from 'react';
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
import {Link, useLocation} from 'react-router-dom';
import './Applications.scss';

// 1) Define an interface for the location's state
interface ICustomLocationState {
  origin?: string;
}

const Applications = () => {
  const [search, setSearch] = useState('');

  // 2) Tell useLocation to expect a location with type ICustomLocationState
  const location = useLocation<ICustomLocationState>();

  // 3) Safely read origin (fallback to 'applications' if it doesn't exist)
  const origin = location.state?.origin || 'applications';
  console.log(origin);

  // Dummy data for funding applications
  const dummyData = [
    {
      id: 1,
      customerUserId: '1',
      farmName: 'Green Valley Farms',
      applicantName: 'Managa Ramalundi',
      fundingAskAmount: 750000,
      creditScore: 720,
      hectares: 50,
      crops: ['White Maize', 'Soybeans'],
      status: 'Pending',
      accountManager: 'Matthew Musandiwa',
    },
    {
      id: 2,
      customerUserId: '2',
      farmName: 'Sunrise Farms',
      applicantName: 'Thulani Mbele',
      fundingAskAmount: 1350000,
      creditScore: 680,
      hectares: 75,
      crops: ['Wheat', 'White Maize'],
      status: 'Approved',
      accountManager: 'Success Mduli',
    },
    {
      id: 3,
      customerUserId: '3',
      farmName: 'Mocumi Farms',
      applicantName: 'Hunter Mocumi',
      fundingAskAmount: 2500000,
      creditScore: 700,
      hectares: 30,
      crops: ['RSSB'],
      status: 'Rejected',
      accountManager: 'Zinzi Saba',
    },
  ];

  // Filter dummy data based on search input
  const filteredData = dummyData.filter((app) => {
    const searchText = search.toLowerCase();
    return (
      app.farmName.toLowerCase().includes(searchText) ||
      app.applicantName.toLowerCase().includes(searchText) ||
      app.status.toLowerCase().includes(searchText)
    );
  });

  return (
    <Box className="applications-container" p={2}>
      <Typography variant="h4" className="heading">
        Funding Applications
      </Typography>
      <Typography variant="body1" className="subheading">
        List of farmers who have applied for funding
      </Typography>

      <Box className="search-row">
        <Paper component="form" className="search-paper">
          <SearchIcon className="search-icon" />
          <InputBase
            placeholder="Search farmers, applications or statuses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
            inputProps={{'aria-label': 'search funding applications'}}
          />
        </Paper>
        <Box className="actions-right">
          <Button variant="outlined" className="filter-button">
            Filter
          </Button>
          <Button variant="contained" className="create-application-button">
            Create New Application
          </Button>
        </Box>
      </Box>

      <TableContainer component={Paper} className="table-container">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Farm Name</TableCell>
              <TableCell>Applicant Name</TableCell>
              <TableCell>Funding Ask Amount</TableCell>
              <TableCell>Credit Score</TableCell>
              <TableCell>Hectares</TableCell>
              <TableCell>Crops</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Account Manager</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredData.map((app) => (
              <TableRow key={app.id}>
                <TableCell>{app.farmName}</TableCell>
                <TableCell>{app.applicantName}</TableCell>
                <TableCell>{`R ${app.fundingAskAmount.toLocaleString()}`}</TableCell>
                <TableCell>{app.creditScore}</TableCell>
                <TableCell>{app.hectares}</TableCell>
                <TableCell>{app.crops.join(', ')}</TableCell>
                <TableCell>{app.status}</TableCell>
                <TableCell>{app.accountManager}</TableCell>
                <TableCell>
                  <Button
                    className="table-action-button"
                    size="small"
                    component={Link}
                    to={{
                      pathname: `/customers/dashboard/${app.customerUserId}/funding-applications`,
                      state: {origin: 'applications'},
                    }}
                  >
                    <FontAwesomeIcon icon={faEye} />
                    See More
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
