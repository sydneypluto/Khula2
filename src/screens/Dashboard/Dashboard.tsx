import React from 'react';
import {Switch, Route} from 'react-router-dom';
import Sidebar from './utils/SideBar/SideBar';
import Header from './utils/Header/Header';
import SidePanel from './utils/SidePanel/SidePanel';
import Overview from './Overview/Overview';
import Accounts from './Accounts/Accounts';
import Orders from './Orders/Orders';
import Products from './Products/Products';
import Farmers from './Farmers/Farmers';
import Analytics from './Analytics/Analytics';
import Vouchers from './Vouchers/Vouchers';
import {Team} from 'screens/Dashboard/Team/Team';
import Intercom from 'screens/Dashboard/utils/Intercom';
import Quotes from 'screens/Dashboard/Quotes/Quotes';
import {ISupplierUserProfile} from 'constants/interfaces';
import {connect} from 'react-redux';
import {OrderDetail} from 'screens/Dashboard/Orders/OrderDetail/OrderDetail';
import {QuoteDetail} from 'screens/Dashboard/Quotes/QuoteDetail/QuoteDetail';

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
              <Route path="/my-accounts" exact component={Accounts} />
              <Route path="/orders" exact component={Orders} />
              <Route
                path="/orders/:id"
                exact
                render={(props) => (
                  <OrderDetail
                    user={this.props.user}
                    invoiceId={props.match.params.id}
                  />
                )}
              />
              {this.props.user.canViewOrdersAcrossAllDepots && (
                <Route path="/quotes" exact component={Quotes} />
              )}
              <Route
                path="/quotes/:id"
                exact
                render={(props) => (
                  <QuoteDetail
                    user={this.props.user}
                    quoteId={props.match.params.id}
                  />
                )}
              />
              {this.props.user.canViewOrdersAcrossAllDepots && (
                <Route path="/analytics" exact component={Analytics} />
              )}
              <Route path="/products" exact component={Products} />
              <Route path="/your-farmers" exact component={Farmers} />
              <Route path="/vouchers" exact component={Vouchers} />
              <Route path="/my-team" exact component={Team} />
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
