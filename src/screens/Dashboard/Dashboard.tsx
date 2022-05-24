import React from 'react';
import {Switch, Route} from 'react-router-dom';
import Sidebar from './utils/SideBar/SideBar';
import Header from './utils/Header/Header';
import SidePanel from './utils/SidePanel/SidePanel';
import Overview from './Overview/Overview';
import Orders from './Orders/Orders';
import Analytics from './Analytics/Analytics';
import Intercom from 'screens/Dashboard/utils/Intercom';
import {ISupplierUserProfile} from 'constants/interfaces';
import {connect} from 'react-redux';
import Customers from 'screens/Dashboard/Customers/Customers';
import Company from 'screens/Dashboard/Company/Company';
import Products from 'screens/Dashboard/Products/Products';
import Invite from 'screens/Dashboard/InviteSupplier/InviteSupplier';
import Quotes from 'screens/Dashboard/Quotes/Quotes';
import Team from './Team/Team';

type DashboardProps = {
  history?: any;
  user: ISupplierUserProfile;
};

/**
 * Dashboard screen
 */
class Dashboard extends React.Component<DashboardProps> {
  state: {
    open: boolean;
  } = {
    open: false,
  };
  render() {
    const permissions = this.props.user.permissions || {};
    return (
      <div className="dashboard-container roboto">
        <Intercom />
        <div className="header-section">
          <Header />
        </div>
        <div className="sidebar-content-section">
          <div className={`sidebar-section open`}>
            <Sidebar />
          </div>
          <div className={`content-section open`}>
            <Switch>
              {/* // todo custom overview for non AECI suppliers*/}
              <Route path="/" exact component={Overview} />
              {permissions.viewAnalytics && (
                <Route path="/analytics" exact component={Analytics} />
              )}
              {(permissions.manageDepotCustomers ||
                permissions.manageCompanyCustomers ||
                permissions.manageAllCustomers) && (
                <Route path="/customers" exact component={Customers} />
              )}
              {(permissions.manageCompanyProducts ||
                permissions.manageAllProducts) && (
                <Route path="/products" exact component={Products} />
              )}
              {(permissions.manageDepotQuotes ||
                permissions.manageCompanyQuotes ||
                permissions.manageAllQuotes) && (
                <Route path="/quotes" exact component={Quotes} />
              )}
              {(permissions.manageDepotOrders ||
                permissions.manageCompanyOrders ||
                permissions.manageAllOrders) && (
                <Route path="/orders" exact component={Orders} />
              )}
              {!permissions.manageCompany &&
                !permissions.manageAllCompanies && (
                  <Route path="/team" component={Team} />
                )}
              {(permissions.manageCompany ||
                permissions.manageAllCompanies) && (
                <Route path="/company" component={Company} />
              )}
              {permissions.onboardSuppliers && (
                <Route path="/onboard" exact component={Invite} />
              )}
            </Switch>
          </div>
          <div className="right-sidebar-section">
            <SidePanel />
          </div>
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(Dashboard);
