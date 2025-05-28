/* eslint-disable no-invalid-this */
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
import {apiGetInputPrograms} from 'constants/Api';

import './Programs.scss';

/* ────────────────────────────────────────────────
   Augmented row type (adds `farmName` from API)
   ────────────────────────────────────────────── */
type ProgramRow = IFarmInputProgramInput & {farmName: string};

type ProgramsProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

type ProgramsStateLocal = {
  search: string;
  sortAsc: boolean;
  page: number;
  rowsPerPage: number;
  sortField: string;
  programs: ProgramRow[];
  loading: boolean;
};

class Programs extends React.Component<ProgramsProps, ProgramsStateLocal> {
  state: ProgramsStateLocal = {
    search: '',
    sortAsc: false, // ↓ newest first by default
    page: 0,
    rowsPerPage: 10,
    sortField: 'createdDate',
    programs: [],
    loading: true,
  };

  /* ---------- helpers ---------- */

  openCreateProgram = () => {
    reduxToggleSidePanel(
      true,
      {panelType: ESidePanelView.ADD_PROGRAM, data: null},
      false,
    );
  };

  handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    this.setState({search: e.target.value, page: 0});

  handleOpenProgram = (id?: number | string) => {
    if (id === undefined) return;
    this.props.history.push(`/programs/${id}`);
  };

  /* ---------- lifecycle ---------- */

  componentDidMount() {
    apiGetInputPrograms().then((res) => {
      const programs: ProgramRow[] = res.map((p: any) => ({
        id: p.id,
        createdDate: p.createdDate,
        farmerId: p.farmerId,
        produceId: p.produceId,
        type: p.type,
        status: p.status,
        hectares: p.hectares,
        lines: p.lines,
        produce: p.produce,
        farmName: p.farmer?.farm?.farmName ?? `Farm #${p.farmerId ?? ''}`,
      }));

      /* newest → oldest */
      programs.sort((a, b) => Number(b.createdDate) - Number(a.createdDate));

      this.setState({programs, loading: false});
    });
  }

  /* ---------- table utils ---------- */

  toggleSort = (field: string) => {
    const {sortField, sortAsc} = this.state;
    this.setState({
      sortField: field,
      sortAsc: sortField === field ? !sortAsc : false, // newest first when switching field
    });
  };

  handleChangePage = (
    _e: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number,
  ) => this.setState({page: newPage});

  handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) =>
    this.setState({rowsPerPage: parseInt(e.target.value, 10), page: 0});

  getFilteredAndSortedData(): ProgramRow[] {
    const {programs, search, sortField, sortAsc} = this.state;
    const searchText = search.toLowerCase();

    const filtered = programs.filter((p) => {
      return (
        (p.farmName ?? '').toLowerCase().includes(searchText) ||
        (p.type || '').toLowerCase().includes(searchText) ||
        (p.status || '').toLowerCase().includes(searchText)
      );
    });

    filtered.sort((a, b) => {
      const aVal =
        sortField === 'createdDate'
          ? Number(a.createdDate)
          : (a as any)[sortField];
      const bVal =
        sortField === 'createdDate'
          ? Number(b.createdDate)
          : (b as any)[sortField];

      if (aVal < bVal) return sortAsc ? -1 : 1;
      if (aVal > bVal) return sortAsc ? 1 : -1;
      return 0;
    });

    return filtered;
  }

  /* ---------- render ---------- */

  render() {
    const {search, page, rowsPerPage, sortField, sortAsc, loading} = this.state;

    const data = this.getFilteredAndSortedData();
    const pagedData = data.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage,
    );

    return (
      <Box className="programs-container table-screen">
        {loading ? (
          <CircularProgress size={40} thickness={4} />
        ) : (
          <Box>
            {/* ------ Header ------ */}
            <Typography variant="h4" className="page-title">
              Programs
            </Typography>
            <Typography variant="body1" className="page-subtitle">
              Tailored seed, chemical and fertiliser plans for farmers
            </Typography>

            {/* ------ Search & actions ------ */}
            <Box className="search-row">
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

            {/* ------ Table ------ */}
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
                  {pagedData.map((prog) => {
                    const dateStr = (prog.createdDate || '').substring(0, 10);
                    const dateISO = new Date(
                      parseFloat(dateStr) * 1000,
                    ).toISOString();

                    const cropName = prog.produce?.name ?? '';
                    const productsCount = prog.lines?.length ?? 0;
                    const value = `R ${
                      prog.lines
                        ? prog.lines
                            .reduce(
                              (acc, line) =>
                                acc +
                                (line.quantity ?? 0) *
                                  (line.product?.price ?? 0),
                              0,
                            )
                            .toFixed(2)
                        : 0
                    }`;

                    const hasLines = productsCount > 0;
                    const actionLabel = hasLines ? 'View' : 'Add';
                    const actionIcon = hasLines ? faPenToSquare : faPlus;

                    return (
                      <TableRow
                        key={prog.id}
                        hover
                        className="clickable-row"
                        onClick={() => this.handleOpenProgram(prog.id)}
                      >
                        <TableCell>
                          {formatDate(dateISO, 'YYYY-MM-DD')}
                        </TableCell>
                        <TableCell>{prog.farmName}</TableCell>
                        <TableCell>{cropName}</TableCell>
                        <TableCell>{prog.type || ''}</TableCell>
                        <TableCell>{productsCount}</TableCell>
                        <TableCell>{prog.hectares ?? 0}</TableCell>
                        <TableCell>{_NumberWithSpaces(value)}</TableCell>
                        <TableCell>{prog.status || ''}</TableCell>
                        <TableCell>
                          <Button
                            className="table-action-button"
                            onClick={(e) => {
                              e.stopPropagation(); // prevent row click
                              this.handleOpenProgram(prog.id);
                            }}
                          >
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

            {/* ------ Pagination ------ */}
            <TablePagination
              component="div"
              count={data.length}
              page={page}
              onChangePage={this.handleChangePage}
              rowsPerPage={rowsPerPage}
              onChangeRowsPerPage={this.handleChangeRowsPerPage}
            />
          </Box>
        )}
      </Box>
    );
  }
}

/* We only need the user slice now */
const mapStateToProps = (state: any) => ({
  user: state.user,
});

export default connect(mapStateToProps)(Programs);
