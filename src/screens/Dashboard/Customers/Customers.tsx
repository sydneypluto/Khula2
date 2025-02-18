import React from 'react';
import {
  IRouteScreenProps,
  ISupplierUserProfile,
  ISupportCustomer,
} from 'constants/interfaces';
import {apiGetSupportCustomers} from 'constants/Api';
import {Box, Button, Snackbar, Typography} from '@material-ui/core';
import {connect} from 'react-redux';
import {Route} from 'react-router-dom';
import {NavigationService} from 'services/index';
import AddIcon from '@material-ui/icons/Add';
import {ESidePanelView, ESupplierUserPermissions} from 'constants/index';
import {reduxToggleSidePanel} from 'appredux/actions';
import {KhulaSupplierTable, Row} from 'components/Table/KhulaSupplierTable';
import {
  customerTableFilters,
  customerTableHeaders,
  customerTableRows,
  customerTableDefaultSortField,
} from 'screens/Dashboard/Customers/CustomerTableSetup';
import InviteCodePanel from './InviteCodePanel/InviteCodePanel';
import AuthenticatedUserService from 'services/AuthenticatedUserService';
import {PermissionsService} from 'services/PermissionsService';
import {ChangeAccountManagerDialog} from 'components/Farmer/ChangeAccountManagerDialog';

type CustomersProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

class Customers extends React.Component<CustomersProps> {
  state: {
    isLoading: boolean;
    customers: ISupportCustomer[];
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
    showChangeAccountManagerDialog: boolean;
    customerToEdit?: ISupportCustomer;
  } = {
    isLoading: true,
    customers: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
    showChangeAccountManagerDialog: false,
    customerToEdit: undefined,
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGetSupportCustomers()
        .then((customers) => {
          this.setState({customers, isLoading: false});
        })
        .catch((err) => {
          alert('Error loading customers');
          console.error(err);
          this.setState({customers: [], isLoading: false});
        });
    });
  }

  refreshCustomers() {
    this.setState({isRefreshing: true}, () => {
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
          this.setState({customers: [], isRefreshing: false});
        });
    });
  }

  openAddCustomer() {
    const type = {
      panelType: ESidePanelView.ADD_CUSTOMER,
    };
    reduxToggleSidePanel(true, type, false);
  }

  openCustomerDetail(customer: ISupportCustomer) {
    NavigationService.navigate(`/customers/${customer?.farmer?.userId}`);
  }

  onChangeAccountManager(customer: ISupportCustomer) {
    this.setState({
      customerToEdit: customer,
      showChangeAccountManagerDialog: true,
    });
  }

  render() {
    const {
      isLoading,
      customers,
      isRefreshing,
      showRefreshedSnackbar,
      showChangeAccountManagerDialog,
      customerToEdit,
    } = this.state;

    const mapRowToCustomer = (row: Row) =>
      // @ts-ignore
      customers.find((customer) => customer.farmer.id == row.id);

    const isAdmin = this.props.user.isAdmin;

    const permissions = new PermissionsService(this.props.user);
    const canAdd = permissions.hasPermission(
      ESupplierUserPermissions.CUSTOMER_ADD,
    );

    return (
      <>
        <div className="table-screen customers-container">
          {AuthenticatedUserService.getInvitationCode()?.length > 0 && (
            <InviteCodePanel />
          )}
          <Typography variant="h5" className="page-title">
            Customers
          </Typography>
          <Route
            render={({}) => (
              <div className="customers-section">
                <Box className="actions-row">
                  {canAdd && (
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={() => this.openAddCustomer()}
                      size="small"
                      className="teams-btn"
                      color={'primary'}
                    >
                      Add customer
                    </Button>
                  )}
                </Box>
                <KhulaSupplierTable
                  headers={customerTableHeaders(isAdmin)}
                  rows={customerTableRows(
                    customers,
                    (customer) => this.onChangeAccountManager(customer),
                    (customer) => this.openCustomerDetail(customer),
                  )}
                  filtersGroups={customerTableFilters}
                  defaultSortField={customerTableDefaultSortField}
                  defaultSortIsAscending={false}
                  isLoading={isLoading}
                  isRefreshing={isRefreshing}
                  onRefresh={() => this.refreshCustomers()}
                  onRowSelect={(row) => {
                    const customer = mapRowToCustomer(row);
                    if (!customer) return;
                    this.openCustomerDetail(customer);
                  }}
                />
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
      </>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Customers);
