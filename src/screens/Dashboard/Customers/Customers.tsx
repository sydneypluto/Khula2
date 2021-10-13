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
import {CustomersTable} from 'screens/Dashboard/Customers/CustomersTable';
import {NavigationService} from 'services/index';
import AddIcon from '@material-ui/icons/Add';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';

type CustomersProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

class Customers extends React.Component<CustomersProps> {
  state: {
    isLoading: boolean;
    customers: ISupportCustomer[];
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
  } = {
    isLoading: true,
    customers: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGetSupportCustomers(this.props.user.userId)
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

  refreshOrders() {
    this.setState({isRefreshing: true}, () => {
      apiGetSupportCustomers(this.props.user.userId)
        .then((customers) => {
          this.setState({
            customers,
            isRefreshing: false,
            showRefreshedSnackbar: true,
          });
        })
        .catch((err) => {
          alert('Error refreshing customers orders');
          console.error(err);
          this.setState({customers: [], isRefreshing: false});
        });
    });
  }

  openAddCustomer() {
    const type = {
      panelType: ESidePanelView.ADD_CUSTOMER,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  render() {
    const {
      isLoading,
      customers,
      isRefreshing,
      showRefreshedSnackbar,
    } = this.state;

    return (
      <>
        <div className="customers-container page-container roboto">
          <Typography variant="h5" className="page-title">
            Customers
          </Typography>
          {!isLoading && customers.length === 0 ? (
            <div className="customers-section">No customers</div>
          ) : (
            <Route
              render={({history}) => (
                <div className="customers-section">
                  <Box className="actions-row">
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
                  </Box>
                  <CustomersTable
                    isLoading={isLoading}
                    customers={customers}
                    onCustomerSelect={(customer) =>
                      NavigationService.navigate(
                        `/customers/${customer.user.id}`,
                      )
                    }
                    onCustomerChat={(customer) =>
                      NavigationService.navigate(
                        `/customers/${customer.user.id}`,
                      )
                    }
                    onRefresh={() => this.refreshOrders()}
                    isRefreshing={isRefreshing}
                  />
                  <Snackbar
                    anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
                    open={showRefreshedSnackbar}
                    onClose={() =>
                      this.setState({showRefreshedSnackbar: false})
                    }
                    autoHideDuration={3000}
                    message="Customers refreshed"
                  />
                </div>
              )}
            />
          )}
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
