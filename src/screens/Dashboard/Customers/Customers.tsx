import React from 'react';
import {
  IRouteScreenProps,
  ISupplierUserProfile,
  ISupportCustomer,
} from 'constants/interfaces';
import { apiGetSupportCustomers } from 'constants/Api';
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
import { connect } from 'react-redux';
import { Route } from 'react-router-dom';
import { NavigationService } from 'services/index';
import AddIcon from '@material-ui/icons/Add';
import { ESupplierUserPermissions } from 'constants/index';
import { reduxToggleSidePanel } from 'appredux/actions';
import InviteCodePanel from './InviteCodePanel/InviteCodePanel';
import AuthenticatedUserService from 'services/AuthenticatedUserService';
import { PermissionsService } from 'services/PermissionsService';
import { ChangeAccountManagerDialog } from 'components/Farmer/ChangeAccountManagerDialog';
import SearchIcon from '@material-ui/icons/Search';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import { Skeleton } from '@material-ui/lab';
import { ESidePanelView } from 'constants/index'; // Ensure this import is present


type CustomersProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

type CustomersState = {
  isLoading: boolean;
  customers: ISupportCustomer[];
  isRefreshing: boolean;
  showRefreshedSnackbar: boolean;
  showChangeAccountManagerDialog: boolean;
  customerToEdit?: ISupportCustomer;

  // Table state
  search: string;
  sortField: string;
  sortAsc: boolean;
  page: number;
  rowsPerPage: number;
};

class Customers extends React.Component<CustomersProps, CustomersState> {
  state: CustomersState = {
    isLoading: true,
    customers: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
    showChangeAccountManagerDialog: false,
    customerToEdit: undefined,

    // Table state
    search: '',
    sortField: 'farmerName', // choose default sort field
    sortAsc: true,
    page: 0,
    rowsPerPage: 10,
  };

  componentDidMount() {
    this.fetchCustomers();
  }

  fetchCustomers() {
    this.setState({ isLoading: true }, () => {
      apiGetSupportCustomers()
        .then((customers) => {
          this.setState({ customers, isLoading: false });
        })
        .catch((err) => {
          alert('Error loading customers');
          console.error(err);
          this.setState({ customers: [], isLoading: false });
        });
    });
  }

  refreshCustomers() {
    this.setState({ isRefreshing: true }, () => {
      apiGetSupportCustomers()
        .then((customers) => {
          this.setState({
            customers,
            isRefreshing: false,
            showRefreshedSnackbar: true,
          });
        })
        .catch((err) => {
          alert('Error refreshing customers');
          console.error(err);
          this.setState({ customers: [], isRefreshing: false });
        });
    });
  }

  openAddCustomer() {
    reduxToggleSidePanel(true, { panelType: ESidePanelView.ADD_CUSTOMER }, false);
  }

  // Updated to navigate to /customers/dashboard/:id
  openCustomerDetail(customer: ISupportCustomer) {
    NavigationService.navigate(`/customers/dashboard/${customer.farmer.userId}`);
  }

  onChangeAccountManager(customer: ISupportCustomer) {
    this.setState({
      customerToEdit: customer,
      showChangeAccountManagerDialog: true,
    });
  }

  handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({ search: e.target.value, page: 0 });
  };

  // Toggling table sort
  toggleSort = (field: string) => {
    const { sortField, sortAsc } = this.state;
    if (sortField === field) {
      // If clicking the same column, flip asc/desc
      this.setState({ sortAsc: !sortAsc });
    } else {
      // Otherwise, switch to new field and default to ascending
      this.setState({ sortField: field, sortAsc: true });
    }
  };

  // Pagination
  handleChangePage = (_event: unknown, newPage: number) => {
    this.setState({ page: newPage });
  };

  handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({
      rowsPerPage: parseInt(e.target.value, 10),
      page: 0,
    });
  };

  // Filter & sort logic
  getFilteredAndSortedCustomers(): ISupportCustomer[] {
    const { customers, search, sortField, sortAsc } = this.state;
    const lowerSearch = search.toLowerCase();

    // 1) Filter
    const filtered = customers.filter((cust) => {
      const fullName = `${cust.farmer.name} ${cust.farmer.surname}`.toLowerCase();
      const farmName = cust.farmer.farm?.name?.toLowerCase() || '';
      const province = cust.farmer.farm?.province?.toLowerCase() || '';
      const address = cust.farmer.address?.toLowerCase() || '';

      return (
        fullName.includes(lowerSearch) ||
        farmName.includes(lowerSearch) ||
        province.includes(lowerSearch) ||
        address.includes(lowerSearch)
      );
    });

    // 2) Sort by chosen field
    filtered.sort((a, b) => {
      let aVal: string | number = '';
      let bVal: string | number = '';

      if (sortField === 'farmerName') {
        aVal = `${a.farmer.name} ${a.farmer.surname}`.toLowerCase();
        bVal = `${b.farmer.name} ${b.farmer.surname}`.toLowerCase();
      } else if (sortField === 'farmName') {
        aVal = a.farmer.farm?.name?.toLowerCase() || '';
        bVal = b.farmer.farm?.name?.toLowerCase() || '';
      } else if (sortField === 'farmHectares') {
        aVal = a.farmer.farm?.sizeHectares || 0;
        bVal = b.farmer.farm?.sizeHectares || 0;
      } else if (sortField === 'province') {
        aVal = a.farmer.farm?.province?.toLowerCase() || '';
        bVal = b.farmer.farm?.province?.toLowerCase() || '';
      }

      if (aVal < bVal) return sortAsc ? -1 : 1;
      if (aVal > bVal) return sortAsc ? 1 : -1;
      return 0;
    });

    return filtered;
  }

  render() {
    const {
      isLoading,
      isRefreshing,
      showRefreshedSnackbar,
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
      ESupplierUserPermissions.CUSTOMER_ADD
    );

    // Filter/sort all customers
    const data = this.getFilteredAndSortedCustomers();
    // Slice for pagination
    const pagedData = data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    return (
      <div className="customers-container">
        {AuthenticatedUserService.getInvitationCode()?.length > 0 && (
          <InviteCodePanel />
        )}

        <Typography variant="h5" className="page-title">
          Farmers
        </Typography>

        <Route
          render={() => (
            <div className="customers-section">
              {/* Search row */}
              <div className="search-row">
                <Paper component="form" className="search-paper" elevation={0}>
                  <SearchIcon className="search-icon" />
                  <InputBase
                    placeholder="Search farmers"
                    value={search}
                    onChange={this.handleSearchChange}
                    className="search-input"
                    inputProps={{ 'aria-label': 'search farmers' }}
                  />
                </Paper>

                <div className="actions-right">
                  <Button
                    variant="outlined"
                    className="filter-button"
                    disabled
                  >
                    Filter
                  </Button>

                  {canAdd && (
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => this.openAddCustomer()}
                      size="medium"
                      className="add-customer-button"
                    >
                      Add farmer
                    </Button>
                  )}
                </div>
              </div>

              {/* If loading => show skeleton placeholders */}
              {isLoading ? (
                <Box mt={2} mb={2}>
                  {/* Title skeleton */}
                  <Skeleton variant="text" width={150} height={28} />
                  <Box height={16} />
                  {/* Table head skeleton */}
                  <Skeleton
                    variant="rect"
                    width="100%"
                    height={35}
                    style={{ borderRadius: 4 }}
                  />
                  <Box height={8} />
                  {/* Table rows skeleton - 5 rows */}
                  {[...Array(5)].map((_, idx) => (
                    <Skeleton
                      key={idx}
                      variant="rect"
                      width="100%"
                      height={30}
                      style={{ borderRadius: 4, marginBottom: 6 }}
                    />
                  ))}
                </Box>
              ) : (
                <Box className="table-container">
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          {/* Farmer column */}
                          <TableCell
                            onClick={() => this.toggleSort('farmerName')}
                            className="clickable"
                          >
                            Farmer
                            {sortField === 'farmerName' &&
                              (sortAsc ? (
                                <ArrowUpwardIcon fontSize="inherit" />
                              ) : (
                                <ArrowDownwardIcon fontSize="inherit" />
                              ))}
                          </TableCell>

                          {/* Farm Name */}
                          <TableCell
                            onClick={() => this.toggleSort('farmName')}
                            className="clickable"
                          >
                            Farm Name
                            {sortField === 'farmName' &&
                              (sortAsc ? (
                                <ArrowUpwardIcon fontSize="inherit" />
                              ) : (
                                <ArrowDownwardIcon fontSize="inherit" />
                              ))}
                          </TableCell>

                          {/* Hectares */}
                          <TableCell
                            onClick={() => this.toggleSort('farmHectares')}
                            className="clickable"
                          >
                            Hectares
                            {sortField === 'farmHectares' &&
                              (sortAsc ? (
                                <ArrowUpwardIcon fontSize="inherit" />
                              ) : (
                                <ArrowDownwardIcon fontSize="inherit" />
                              ))}
                          </TableCell>

                          {/* Province */}
                          <TableCell
                            onClick={() => this.toggleSort('province')}
                            className="clickable"
                          >
                            Province
                            {sortField === 'province' &&
                              (sortAsc ? (
                                <ArrowUpwardIcon fontSize="inherit" />
                              ) : (
                                <ArrowDownwardIcon fontSize="inherit" />
                              ))}
                          </TableCell>

                          {/* Address */}
                          <TableCell>Address</TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {pagedData.map((cust) => {
                          const fullName = `${cust.farmer.name} ${cust.farmer.surname}`;
                          const farmName = cust.farmer.farm?.name || '';
                          const farmHectares = cust.farmer.farm?.sizeHectares || '';
                          const province = cust.farmer.farm?.province || '';
                          const address = cust.farmer.address || '';

                          return (
                            <TableRow
                              key={cust.farmer.id}
                              onClick={() => this.openCustomerDetail(cust)}
                              style={{ cursor: 'pointer' }}
                            >
                              <TableCell>{fullName}</TableCell>
                              <TableCell>{farmName}</TableCell>
                              <TableCell>{farmHectares}</TableCell>
                              <TableCell>{province}</TableCell>
                              <TableCell>{address}</TableCell>
                            </TableRow>
                          );
                        })}

                        {/* If no data */}
                        {pagedData.length === 0 && !isLoading && (
                          <TableRow>
                            <TableCell colSpan={5}>No farmers found</TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  {/* Pagination */}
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

              {/* Snackbars & dialogs */}
              <Snackbar
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                open={showRefreshedSnackbar}
                onClose={() => this.setState({ showRefreshedSnackbar: false })}
                autoHideDuration={3000}
                message="Customers refreshed"
              />

              <ChangeAccountManagerDialog
                user={this.props.user}
                customer={customerToEdit}
                open={showChangeAccountManagerDialog}
                onClose={() =>
                  this.setState({
                    showChangeAccountManagerDialog: false,
                  })
                }
                onSuccess={() => this.refreshCustomers()}
              />
            </div>
          )}
        />
      </div>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(Customers);
