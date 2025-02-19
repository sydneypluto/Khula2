import React, {useEffect} from 'react';
import { Switch, Route } from 'react-router-dom';
import Drawer from './utils/Drawer/Drawer';
import SidePanel from './utils/SidePanel/SidePanel';
import Overview from './Overview/Overview';
import Orders from './Orders/Orders';
import Analytics from './Analytics/Analytics';
import Intercom from 'screens/Dashboard/utils/Intercom';
import { ISupplierUserProfile } from 'constants/interfaces';
import { connect } from 'react-redux';
import Customers from 'screens/Dashboard/Customers/Customers';
import Company from 'screens/Dashboard/Company/Company';
import Products from 'screens/Dashboard/Products/Products';
import Invite from 'screens/Dashboard/InviteSupplier/InviteSupplier';
import Quotes from 'screens/Dashboard/Quotes/Quotes';
import Team from './Team/Team';
import { PermissionsService } from 'services/PermissionsService';
import Inventory from 'screens/Dashboard/Inventory/Inventory';
import { useLocation } from 'react-router';
import PurchaseOrders from 'screens/Dashboard/PurchaseOrders/PurchaseOrders';
import OrderBundles from 'screens/Dashboard/OrderBundles/OrderBundles';
import Programs from 'screens/Dashboard/Programs/Programs';
import Funding from 'screens/Dashboard/Funding/Funding';

// Import the ProgramCreate component
import { ProgramCreate } from 'screens/Dashboard/Programs/ProgramCreate/ProgramCreate';

import './Dashboard.scss';

type DashboardProps = {
  history?: any;
  user: ISupplierUserProfile;
  productState?: any;        // We'll map Redux "products" slice to this
  createProgramState?: any;  // We'll map Redux "createProgram" slice to this
};

class Dashboard extends React.Component<DashboardProps> {
  state = {
    isDrawerOpen: false,
  };

  openDrawer() {
    this.setState({ isDrawerOpen: true });
  }

  closeDrawer() {
    this.setState({ isDrawerOpen: false });
  }

  render() {
    const permissionsService = new PermissionsService(this.props.user);

    return (
      <div className="dashboard-container roboto">
        <Intercom />

        <div className="body-section">
          <div className="drawer-section open">
            <Drawer
              isDrawerOpen={this.state.isDrawerOpen}
              onDrawerClose={() => this.closeDrawer()}
            />
            <LocationListener onLocationChange={() => this.closeDrawer()} />
          </div>

          <div className="content-section open">
            {/* MAIN CONTENT WRAPPER */}
            <div className="main-content-container">
              <Switch>
                <Route path="/" exact component={Overview} />
                {permissionsService.shouldShowAnalytics() && (
                  <Route path="/analytics" exact component={Analytics} />
                )}
                {permissionsService.shouldShowCustomers() && (
                  <Route path="/customers" exact component={Customers} />
                )}
                {permissionsService.shouldShowProducts() && (
                  <Route path="/products" exact component={Products} />
                )}
                {permissionsService.shouldShowInventory() && (
                  <Route path="/inventory" exact component={Inventory} />
                )}
                {permissionsService.shouldShowQuotes() && (
                  <Route path="/quotes" exact component={Quotes} />
                )}
                {permissionsService.shouldShowOrders() && (
                  <Route path="/orders" exact component={Orders} />
                )}
                {permissionsService.shouldShowPurchaseOrders() && (
                  <Route
                    path="/purchase-orders"
                    exact
                    component={PurchaseOrders}
                  />
                )}

                {/* Programs list */}
                {permissionsService.shouldShowPrograms() && (
                  <Route path="/programs" exact component={Programs} />
                )}

                {/**
                 * Programs create view:
                 * Instead of component={ProgramCreate}, use the "render" prop
                 * to pass productState & createProgramState.
                 * This ensures ProgramCreate can safely access props.productState.products
                 */}
                {permissionsService.shouldShowPrograms() && (
                  <Route
                    path="/programs/create"
                    exact
                    render={() => (
                      <ProgramCreate
                        user={this.props.user}
                        productState={this.props.productState}
                        createProgramState={this.props.createProgramState}
                      />
                    )}
                  />
                )}

                {permissionsService.shouldShowFundingApplications() && (
                  <Route path="/funding" exact component={Funding} />
                )}

                {!permissionsService.shouldShowCompany() && (
                  <Route path="/team" component={Team} />
                )}
                {permissionsService.shouldShowCompany() && (
                  <Route path="/company" component={Company} />
                )}
                {permissionsService.shouldShowOnboard() && (
                  <Route path="/onboard" exact component={Invite} />
                )}
                {permissionsService.shouldShowOrderBundles() && (
                  <Route
                    path="/order-bundles"
                    exact
                    component={OrderBundles}
                  />
                )}
              </Switch>
            </div>
          </div>

          <div className="right-sidebar-section">
            <SidePanel />
          </div>
        </div>
      </div>
    );
  }
}

function LocationListener(props: { onLocationChange: VoidFunction }) {
  const location = useLocation();
  useEffect(() => {
    if (location.pathname) props.onLocationChange();
  }, [location.pathname]);
  return null;
}

/**
 * mapStateToProps:
 * - "products" is the name used in your rootReducer
 * - we map it to "productState" in this component's props
 *   so ProgramCreate can do props.productState.products
 */
const mapStateToProps = (state: any) => {
  return {
    user: state.user,

    // This is crucial: your root reducer's "products" slice is
    // what we pass as "productState" to the component
    productState: state.products,

    // Similarly, "createProgram" slice is passed as "createProgramState"
    createProgramState: state.createProgram,
  };
};

export default connect(mapStateToProps)(Dashboard);
