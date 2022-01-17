import React from 'react';
import {Switch, Route} from 'react-router-dom';
import Sidebar from './utils/SideBar/SideBar';
import Header from './utils/Header/Header';
import SidePanel from './utils/SidePanel/SidePanel';
import Overview from './Overview/Overview';
import Orders from './Orders/Orders';
import Analytics from './Analytics/Analytics';
import Intercom from 'screens/Dashboard/utils/Intercom';
import Quotes from 'screens/Dashboard/Quotes/Quotes';
import {ISupplierUserProfile} from 'constants/interfaces';
import {connect} from 'react-redux';
import Customers from 'screens/Dashboard/Customers/Customers';
import Company from 'screens/Dashboard/Company/Company';
import {Products} from 'screens/Dashboard/Products/Products';
import Invite from 'screens/Dashboard/InviteSupplier/InviteSupplier';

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
              <Route path="/" exact component={Overview} />
              {this.props.user.canViewOrdersAcrossAllDepots && (
                <Route path="/analytics" exact component={Analytics} />
              )}
              <Route path="/customers" exact component={Customers} />
              <Route path="/products" exact component={Products} />
              <Route path="/orders" exact component={Orders} />
              <Route path="/quotes" exact component={Quotes} />
              {/* {this.props.user.canViewOrdersAcrossAllDepots && (*/}
              {/*  <Route path="/depots" exact component={Depots2} />*/}
              {/* )}*/}
              {/* <Route path="/my-team" exact component={Team} />*/}
              <Route path="/company" exact component={Company} />
              {this.props.user.canViewOrdersAcrossAllDepots && (
                <Route path="/invite" exact component={Invite} />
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
