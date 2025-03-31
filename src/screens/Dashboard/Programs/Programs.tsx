import React from 'react';
import {connect} from 'react-redux';
import {IRouteScreenProps, ISupplierUserProfile} from 'constants/interfaces';
import {
  Box,
  Button,
  InputBase,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  TablePagination,
  CircularProgress,
} from '@material-ui/core';
import {
  ArrowUpward,
  ArrowDownward,
  Search as SearchIcon,
} from '@material-ui/icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faPlus, faPenToSquare} from '@fortawesome/pro-regular-svg-icons';

import {reduxToggleSidePanel} from 'appredux/actions';
import {_NumberWithSpaces, ESidePanelView, formatDate} from 'constants/index';
import {IFarmInputProgramInput} from 'appredux/reducers/reducer-programs';
// import { Route, Switch } from 'react-router-dom';  // <— No longer needed for ProgramCreate route here
// import { ProgramCreate } from './ProgramCreate/ProgramCreate'; // <— If we're deferring to Dashboard.tsx, remove or comment out
import './Programs.scss';
import {apiGetInputPrograms} from 'constants/Api';
import {AppLoader} from 'AppLoader';

type ProgramsProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
  allPrograms: IFarmInputProgramInput[]; // from Redux
  // If ProgramCreate needs more props from Redux (productState, createProgramState, etc.),
  // add them here.
};

type ProgramsStateLocal = {
  search: string;
  sortAsc: boolean;
  page: number;
  rowsPerPage: number;
  sortField: string;
  programs: IFarmInputProgramInput[];
  loading: boolean;
};

class Programs extends React.Component<ProgramsProps, ProgramsStateLocal> {
  state: ProgramsStateLocal = {
    search: '',
    sortAsc: true,
    page: 0,
    rowsPerPage: 10,
    sortField: 'createdDate',
    programs: [],
    loading: true,
  };

  /**
   * Instead of routing to /programs/create, we open the side panel
   * with panelType = ESidePanelView.ADD_PROGRAM
   * This ensures the side panel with ProgramForm is shown.
   */
  openCreateProgram = () => {
    reduxToggleSidePanel(
      true,
      {panelType: ESidePanelView.ADD_PROGRAM, data: null},
      false,
    );
  };

  handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({search: e.target.value, page: 0});
  };
  getPrograms = () => {
    apiGetInputPrograms().then((res) => {
      console.log('Programs:', res);
      const programs: IFarmInputProgramInput[] = res.map((p: any) => {
        return {
          id: p.id,
          createdDate: p.createdDate,
          farmerId: p.farmerId,
          produceId: p.produceId,
          type: p.type,
          status: p.status,
          hectares: p.hectares,
          lines: p.lines,
          produce: p.produce,
        };
      });
      this.setState({programs, loading: false});
    });
  };
  componentDidMount() {
    this.getPrograms();
  }
  toggleSort = (field: string) => {
    const {sortField, sortAsc} = this.state;
    if (sortField === field) {
      this.setState({sortAsc: !sortAsc});
    } else {
      this.setState({sortField: field, sortAsc: true});
    }
  };

  handleChangePage = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number,
  ) => {
    this.setState({page: newPage});
  };

  handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({
      rowsPerPage: parseInt(event.target.value, 10),
      page: 0,
    });
  };

  getFilteredAndSortedData(): IFarmInputProgramInput[] {
    const {allPrograms} = this.props;
    const {search, sortField, sortAsc} = this.state;

    // 1. Filter by search
    const filtered = allPrograms.filter((prog) => {
      const farmName = `Farm #${prog.farmerId ?? ''}`;
      const searchText = search.toLowerCase();
      return (
        farmName.toLowerCase().includes(searchText) ||
        (prog.type || '').toLowerCase().includes(searchText) ||
        (prog.status || '').toLowerCase().includes(searchText)
      );
    });

    // 2. Sort
    filtered.sort((a, b) => {
      const aVal = (a as any)[sortField];
      const bVal = (b as any)[sortField];
      if (aVal < bVal) return sortAsc ? -1 : 1;
      if (aVal > bVal) return sortAsc ? 1 : -1;
      return 0;
    });

    return filtered;
  }

  render() {
    const {
      search,
      page,
      rowsPerPage,
      sortField,
      sortAsc,
      loading,
      programs,
    } = this.state;

    // Get processed data
    const data = this.getFilteredAndSortedData();
    const pagedData = data.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage,
    );

    return (
      <Box className="programs-container">
        {loading ? (
          <CircularProgress size={40} thickness={4} />
        ) : (
          <Box>
            <Typography variant="h4" className="heading">
              Programs
            </Typography>
            <Typography variant="body1" className="subheading">
              Tailored seed, chemical and fertiliser plans for farmers
            </Typography>

            <Box className="search-row">
              {/* Search bar on the left */}
              <Paper component="form" className="search-paper">
                <SearchIcon className="search-icon" />
                <InputBase
                  placeholder="Search farmers, programs or types..."
                  value={search}
                  onChange={this.handleSearchChange}
                  className="search-input"
                  inputProps={{'aria-label': 'search programs'}}
                />
              </Paper>

              {/* Buttons on the right */}
              <Box className="actions-right">
                <Button variant="outlined" className="filter-button">
                  Filter
                </Button>

                <Button
                  onClick={this.openCreateProgram}
                  className="create-program-button"
                  startIcon={<FontAwesomeIcon icon={faPlus} />}
                >
                  Create New Program
                </Button>
              </Box>
            </Box>

            <TableContainer component={Paper} className="table-container">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell
                      onClick={() => this.toggleSort('createdDate')}
                      className="clickable"
                    >
                      Date
                      {sortField === 'createdDate' &&
                        (sortAsc ? (
                          <ArrowUpward fontSize="inherit" />
                        ) : (
                          <ArrowDownward fontSize="inherit" />
                        ))}
                    </TableCell>
                    <TableCell>Farm</TableCell>
                    <TableCell>Crop</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell># Products</TableCell>
                    <TableCell>Hectares</TableCell>
                    <TableCell>Value</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {programs.map((prog) => {
                    const dateStr = (prog.createdDate || '').substring(0, 10);
                    const farmName = `Farm #${prog.farmerId ?? ''}`;
                    const cropName = `${prog.produce.name ?? ''}`;
                    const productsCount = prog.lines ? prog.lines.length : 0;
                    const value = `R ${
                      prog?.lines
                        ? prog?.lines.reduce((acc, line) => {
                            return (
                              acc +
                              (line.quantity ?? 0) * (line.product?.price ?? 0)
                            );
                          }, 0).toFixed(2)
                        : 0
                    }`;

                    // If "Approved" => show an "Edit" button; otherwise => "Add"
                    const isApproved = prog.status === 'Approved';
                    const actionLabel = isApproved ? 'Edit' : 'Add';
                    const actionIcon = isApproved ? faPenToSquare : faPlus;
                    const date=(new Date(parseFloat(dateStr) * 1000)).toISOString()
                    return (
                      <TableRow key={prog.id}>
                        <TableCell>{formatDate(date,'YYYY-MM-DD')}</TableCell>
                        <TableCell>{farmName}</TableCell>
                        <TableCell>{cropName}</TableCell>
                        <TableCell>{prog.type || ''}</TableCell>
                        <TableCell>{productsCount}</TableCell>
                        <TableCell>{prog.hectares ?? 0}</TableCell>
                        <TableCell>{_NumberWithSpaces(value)}</TableCell>
                        <TableCell>{prog.status || ''}</TableCell>
                        <TableCell>
                          <Button className="table-action-button">
                            <FontAwesomeIcon icon={actionIcon} />
                            {actionLabel}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}

                  {pagedData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} className="no-programs-cell">
                        No programs found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={data.length}
              page={page}
              onChangePage={this.handleChangePage}
              rowsPerPage={rowsPerPage}
              onChangeRowsPerPage={this.handleChangeRowsPerPage}
            />

            {/*
          Removed or commented out the Switch/Route for /programs/create,
          because we want to rely on the route declared in Dashboard.tsx.
        */}
          </Box>
        )}
      </Box>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
    allPrograms: state.programs.allPrograms,
  };
};

export default connect(mapStateToProps)(Programs);
