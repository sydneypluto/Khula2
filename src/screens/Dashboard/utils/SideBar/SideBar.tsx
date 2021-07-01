import React from 'react';
import SideBarItem from './utils/SideBarItem';
import {raSETUSER} from 'appredux/actions';
import {lshREMOVEAUTH} from 'constants/LocalStorageService';
import NavigationService from 'constants/NavigationService';
import {Paper} from '@material-ui/core';
import {ISupplierUserProfile} from 'constants/interfaces';
import {connect} from 'react-redux';

type SidebarProps = {
  user: ISupplierUserProfile;
  open?: boolean;
  toggle?: (prop?: boolean) => any;
};

/**
 * Sidebar component for navigation
 */
class Sidebar extends React.Component<SidebarProps> {
  state: {
    sidebarOpen: boolean;
  } = {
    sidebarOpen: false,
  };
  logout() {
    raSETUSER(undefined);
    lshREMOVEAUTH();
    NavigationService.navigate('/login');
  }
  toggle() {
    if (this.props.toggle) {
      this.props.toggle();
    }
  }
  render() {
    return (
      <Paper className={`navmenu-container open`}>
        <div className="top-btns">
          <SideBarItem to="/" title="Overview" />
          {this.props.user.canViewOrdersAcrossAllDepots && (
            <SideBarItem to="/analytics" title="Analytics" />
          )}
          <SideBarItem to="/orders" title="Orders" />
          {this.props.user.canViewOrdersAcrossAllDepots && (
            <SideBarItem to="/quotes" title="Quotes" />
          )}
          <SideBarItem to="/my-team" title="My Team" />
          {/* <SideBarItem to="/my-accounts" title="My Accounts"/>*/}
          {/* <SideBarItem to="/products" title="Products"/>*/}
          {/* <SideBarItem to="/your-farmers" title="Your Farmers"/>*/}
          {/* <SideBarItem to="/vouchers" title="Vouchers"/>*/}
        </div>
        <div className="bottom-btns">
          <div className="logout-btn btn" onClick={() => this.logout()}>
            <div className="btn-icon-container">
              <span className={`icon icon-exit`}></span>
            </div>
            <div className="nav-title-container line-container">
              <span className="nav-title">logout</span>
            </div>
          </div>
        </div>
      </Paper>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Sidebar);
