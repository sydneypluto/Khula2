/* eslint-disable no-invalid-this */
import React from 'react';
import {
  IRouteScreenProps,
  ISupplierUserProfile,
  ISupportCustomer,
} from 'constants/interfaces';
import {
  apiFarmerCreate,
  apiFarmerInvite,
  apiGetSupportCustomers,
} from 'constants/Api';
import {
  Box,
  Button,
  InputBase,
  Paper,
  Snackbar,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  TablePagination,
} from '@material-ui/core';
import {connect} from 'react-redux';
import {Route} from 'react-router-dom';
import {NavigationService} from 'services/index';
import AddIcon from '@material-ui/icons/Add';
import {ESupplierUserPermissions} from 'constants/index';
import {reduxToggleSidePanel} from 'appredux/actions';
import {PermissionsService} from 'services/PermissionsService';
import {ChangeAccountManagerDialog} from 'components/Farmer/ChangeAccountManagerDialog';
import SearchIcon from '@material-ui/icons/Search';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import {Skeleton} from '@material-ui/lab';
import {ESidePanelView} from 'constants/index';

import InviteCodePanel from './InviteCodePanel/InviteCodePanel';
import InviteFarmersDialog, {
  FarmerDraft,
} from './InviteFarmers/InviteFarmersDialog';
import {v4 as uuid} from 'uuid';

type CustomersProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

interface CustomersState {
  /** API & dialog state */
  isLoading: boolean;
  isRefreshing: boolean;
  showRefreshedSnackbar: boolean;
  customers: ISupportCustomer[];
  showInviteDialog: boolean;
  isInviting: boolean;
  showChangeAccountManagerDialog: boolean;
  customerToEdit?: ISupportCustomer;
  showNotAcceptedSnackbar: boolean;

  /** table ui state */
  search: string;
  sortField: string;
  sortAsc: boolean;
  page: number;
  rowsPerPage: number;
}

class Customers extends React.Component<CustomersProps, CustomersState> {
  state: CustomersState = {
    /* data */
    isLoading: true,
    isRefreshing: false,
    showRefreshedSnackbar: false,
    customers: [],
    /* dialogs */
    showInviteDialog: false,
    isInviting: false,
    showChangeAccountManagerDialog: false,
    customerToEdit: undefined,
    showNotAcceptedSnackbar: false,
    /* table */
    search: '',
    sortField: 'farmerName',
    sortAsc: true,
    page: 0,
    rowsPerPage: 10,
  };

  /* ───────────────── life-cycle ───────────────── */
  componentDidMount() {
    this.fetchCustomers();
  }

  /* ───────────────── data fetch helpers ───────────────── */
  fetchCustomers = () => {
    this.setState({isLoading: true}, () => {
      apiGetSupportCustomers()
        .then((customers) => this.setState({customers, isLoading: false}))
        .catch((err) => {
          alert('Error loading customers');
          console.error(err);
          this.setState({customers: [], isLoading: false});
        });
    });
  };

  refreshCustomers = () => {
    this.setState({isRefreshing: true}, () => {
      apiGetSupportCustomers()
        .then((customers) =>
          this.setState({
            customers,
            isRefreshing: false,
            showRefreshedSnackbar: true,
          }),
        )
        .catch((err) => {
          alert('Error refreshing customers');
          console.error(err);
          this.setState({customers: [], isRefreshing: false});
        });
    });
  };

  /* ───────────────── navigation helpers ───────────────── */
  openAddCustomer = () =>
    reduxToggleSidePanel(true, {panelType: ESidePanelView.ADD_CUSTOMER}, false);

  openCustomerDetail = (cust: ISupportCustomer) => {
    if (!cust.farmerAccepted) {
      this.setState({showNotAcceptedSnackbar: true});
      return;
    }
    NavigationService.navigate(`/customers/dashboard/${cust.farmer.userId}`);
  };

  /* ───────────────── table helpers ───────────────── */
  handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    this.setState({search: e.target.value, page: 0});

  /**
   * Toggle the sort order or switch to a new column.
   *
   * @param {string} field - Column key to sort by.
   * @return {void}
   */
  toggleSort = (field: string): void =>
    this.setState((prev) => ({
      sortField: field,
      sortAsc: prev.sortField === field ? !prev.sortAsc : true,
    }));

  handleChangePage = (_: unknown, newPage: number) =>
    this.setState({page: newPage});

  handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) =>
    this.setState({rowsPerPage: +e.target.value, page: 0});

  /* ───────────────── filter/sort ───────────────── */
  getFilteredAndSortedCustomers = (): ISupportCustomer[] => {
    const {customers, search, sortField, sortAsc} = this.state;
    const lower = search.toLowerCase();

    const filtered = customers.filter((c) => {
      const fullName = `${c.farmer.name} ${c.farmer.surname}`.toLowerCase();
      return (
        fullName.includes(lower) ||
        c.farmer.farm?.name?.toLowerCase().includes(lower) ||
        c.farmer.farm?.province?.toLowerCase().includes(lower) ||
        (c.farmer.address || '').toLowerCase().includes(lower)
      );
    });

    const val = (c: ISupportCustomer): string | number => {
      switch (sortField) {
        case 'farmName':
          return c.farmer.farm?.name?.toLowerCase() || '';
        case 'farmHectares':
          return c.farmer.farm?.sizeHectares || 0;
        case 'province':
          return c.farmer.farm?.province?.toLowerCase() || '';
        default:
          return `${c.farmer.name} ${c.farmer.surname}`.toLowerCase();
      }
    };

    filtered.sort((a, b) => {
      const [aV, bV] = [val(a), val(b)];
      if (aV < bV) return sortAsc ? -1 : 1;
      if (aV > bV) return sortAsc ? 1 : -1;
      return 0;
    });

    return filtered;
  };

  handleInviteFarmers = async (
    existingFarmerEmails: string[],
    newFarmersToCreate: FarmerDraft[],
  ) => {
    this.setState({isInviting: true});
    const farmersToInvite = [...existingFarmerEmails];
    const createNewFarmers = newFarmersToCreate.map((submission) =>
      apiFarmerCreate({
        username: submission.email,
        password: uuid(),
        name: submission.firstName,
        surname: submission.lastName,
        email: submission.email,
        phone: submission.phone,
        registrationId: '',
        farmName: submission.company,
      })
        .then(() => farmersToInvite.push(submission.email))
        .catch((error) => {
          alert(
            `Failed to add farmer: ${submission.email}. Please try again later.`,
          );
          console.log(`Failed to create farmer: ${submission.email}`, error);
        }),
    );
    await Promise.all(createNewFarmers);

    apiFarmerInvite(farmersToInvite)
      .then((response) => {
        if (!response.success) throw new Error(response.message);
        this.setState({
          isInviting: false,
          showInviteDialog: false,
        });
        this.refreshCustomers();
      })
      .catch((error) => {
        alert(`Failed to invite farmers. Please try again later.`);
        console.error('Error inviting farmers:', error);
      })
      .finally(() => {
        this.setState({
          isInviting: false,
          showInviteDialog: false,
        });
      });
  };

  /* ───────────────── render ───────────────── */
  render() {
    const {
      isLoading,
      showRefreshedSnackbar,
      showInviteDialog,
      showChangeAccountManagerDialog,
      customerToEdit,
      search,
      sortField,
      sortAsc,
      page,
      rowsPerPage,
    } = this.state;

    const permissions = new PermissionsService(this.props.user);
    const canAdd = permissions.hasPermission(
      ESupplierUserPermissions.CUSTOMER_ADD,
    );

    /* ───── derive role safely ───── */
    const role = (permissions as unknown as {role?: string}).role;
    const isClient = role === 'CLIENT';

    const data = this.getFilteredAndSortedCustomers();
    const paged = data.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage,
    );

    return (
      <div className="customers-container table-container">
        <InviteCodePanel />

        <Typography variant="h4" className="page-title">
          Farmers
        </Typography>
        <Typography variant="body1" className="page-subtitle">
          List of your farmers
        </Typography>

        <Route
          render={() => (
            <div className="customers-section">
              {/* search row */}
              <div className="search-row">
                <Paper component="form" className="search-paper" elevation={0}>
                  <SearchIcon className="search-icon" />
                  <InputBase
                    placeholder="Search farmers"
                    value={search}
                    onChange={this.handleSearchChange}
                    className="search-input"
                    inputProps={{'aria-label': 'search farmers'}}
                  />
                </Paper>

                <div className="actions-right">
                  <Button variant="outlined" className="filter-button" disabled>
                    Filter
                  </Button>

                  {canAdd && (
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      size="medium"
                      className="add-customer-button"
                      onClick={() => this.setState({showInviteDialog: true})}
                    >
                      {isClient ? 'Invite farmer' : 'Add farmer'}
                    </Button>
                  )}
                </div>
              </div>

              {/* table / skeleton */}
              {isLoading ? (
                <Box mt={2} mb={2}>
                  <Skeleton variant="text" width={150} height={28} />
                  <Box height={16} />
                  <Skeleton variant="rect" width="100%" height={35} />
                  <Box height={8} />
                  {[...Array(5)].map((_, i) => (
                    <Skeleton
                      key={i}
                      variant="rect"
                      width="100%"
                      height={30}
                      style={{marginBottom: 6}}
                    />
                  ))}
                </Box>
              ) : (
                <Box className="table-container">
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          {[
                            {field: 'farmerName', label: 'Farmer'},
                            {field: 'farmName', label: 'Farm Name'},
                            {field: 'farmHectares', label: 'Hectares'},
                            {field: 'province', label: 'Province'},
                            {field: 'farmAddress', label: 'Address'},
                            {field: 'farmerAccepted', label: 'Accepted'},
                          ].map((col) => (
                            <TableCell
                              key={col.field}
                              onClick={() => this.toggleSort(col.field)}
                              className="clickable"
                            >
                              {col.label}
                              {sortField === col.field &&
                                (sortAsc ? (
                                  <ArrowUpwardIcon fontSize="inherit" />
                                ) : (
                                  <ArrowDownwardIcon fontSize="inherit" />
                                ))}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {paged.map((c) => (
                          <TableRow
                            key={c.farmer.id}
                            onClick={() => this.openCustomerDetail(c)}
                            style={{cursor: 'pointer'}}
                          >
                            <TableCell>{`${c.farmer.name} ${c.farmer.surname}`}</TableCell>
                            <TableCell>{c.farmer.farm?.name}</TableCell>
                            <TableCell>{c.farmer.farm?.sizeHectares}</TableCell>
                            <TableCell>{c.farmer.farm?.province}</TableCell>
                            <TableCell>{c.farmer.address}</TableCell>
                            <TableCell>
                              {c.farmerAccepted ? 'Yes' : 'No'}
                            </TableCell>
                          </TableRow>
                        ))}

                        {paged.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5}>No farmers found</TableCell>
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
                </Box>
              )}

              {/* snackbars & dialogs */}
              <Snackbar
                anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
                open={showRefreshedSnackbar}
                onClose={() => this.setState({showRefreshedSnackbar: false})}
                autoHideDuration={3000}
                message="Customers refreshed"
              />

              <ChangeAccountManagerDialog
                user={this.props.user}
                customer={customerToEdit}
                open={showChangeAccountManagerDialog}
                onClose={() =>
                  this.setState({showChangeAccountManagerDialog: false})
                }
                onSuccess={this.refreshCustomers}
              />
              <InviteFarmersDialog
                open={showInviteDialog}
                onClose={() => this.setState({showInviteDialog: false})}
                onSubmit={(existingFarmerEmails, newFarmerToCreate) =>
                  this.handleInviteFarmers(
                    existingFarmerEmails,
                    newFarmerToCreate,
                  )
                }
                isSubmitting={this.state.isInviting}
              />
              <Snackbar
                anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
                open={this.state.showNotAcceptedSnackbar}
                onClose={() => this.setState({showNotAcceptedSnackbar: false})}
                autoHideDuration={3000}
                message="Customer hasn't accepted yet."
              />
            </div>
          )}
        />
      </div>
    );
  }
}

/* ───────────────── redux wire-up ───────────────── */
const mapStateToProps = (state: any) => ({user: state.user});
export default connect(mapStateToProps)(Customers);
