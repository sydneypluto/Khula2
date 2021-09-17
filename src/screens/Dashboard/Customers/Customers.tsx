import React from 'react';
import {
  IFarmer,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {apiSearchFarmers} from 'constants/Api';
import {Snackbar, Typography} from '@material-ui/core';
import {connect} from 'react-redux';
import {Route} from 'react-router-dom';
import NavigationService from 'constants/NavigationService';
import {CustomersTable} from 'screens/Dashboard/Customers/CustomersTable';

type CustomersProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

class Customers extends React.Component<CustomersProps> {
  state: {
    isLoading: boolean;
    customers: IFarmer[];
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
      apiSearchFarmers('Ja') // todo fetch customers
        .then((customers: IFarmer[]) => {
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
      apiSearchFarmers('Ja') // todo fetch customers
        .then((customers: IFarmer[]) => {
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
                  <CustomersTable
                    isLoading={isLoading}
                    farmers={customers}
                    onFarmerSelect={(farmer) =>
                      NavigationService.navigate(`/farmers/${farmer.id}`)
                    }
                    onFarmerChat={(farmer) =>
                      NavigationService.navigate(`/farmers/${farmer.id}`)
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
