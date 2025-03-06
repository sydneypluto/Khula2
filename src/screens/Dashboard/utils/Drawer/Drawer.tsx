import React, {ReactNode} from 'react';
import {reduxClearAll} from 'appredux/actions';
import {lshREMOVEAUTH} from 'services/LocalStorageService';
import NavigationService from 'services/NavigationService';
import {
  Box,
  Card,
  Divider,
  Drawer as MuiDrawer,
  List,
  ListItem,
  ListItemIcon,
  Toolbar,
  Typography,
  CardContent,
  Avatar,
  Menu,
  MenuItem,
  CardActionArea,
  withWidth,
  Hidden,
} from '@material-ui/core';
import {ISupplierUserProfile} from 'constants/interfaces';
import {connect} from 'react-redux';
import AssessmentIcon from '@material-ui/icons/Assessment';
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import PieChartIcon from '@material-ui/icons/PieChart';
import EmailIcon from '@material-ui/icons/Email';
import PhoneIcon from '@material-ui/icons/Phone';
import AccountBoxIcon from '@material-ui/icons/AccountBox';
import LocalShippingIcon from '@material-ui/icons/LocalShipping';
import BusinessIcon from '@material-ui/icons/Business';
import ShoppingCartIcon from '@material-ui/icons/ShoppingCart';
import PersonAddIcon from '@material-ui/icons/PersonAdd';
import StoreIcon from '@material-ui/icons/Store';
import AssignmentIcon from '@material-ui/icons/Assignment';
import AllInboxIcon from '@material-ui/icons/AllInbox';
import TodayIcon from '@material-ui/icons/Today';
import AccountBalanceIcon from '@material-ui/icons/AccountBalance';
import {NavLink} from 'react-router-dom';
import {UpdatePasswordDialog} from 'components/UpdatePasswordDialog/UpdatePasswordDialog';
import {PERSISTOR} from 'appredux/index';
import {PermissionsService} from 'services/PermissionsService';
import HomeWorkIcon from '@material-ui/icons/HomeWork';
import BrowserNotificationService from 'services/BrowserNotificationService';
import {Breakpoint} from '@material-ui/core/styles/createBreakpoints';

type DrawerProps = {
  user: ISupplierUserProfile;
  isDrawerOpen: boolean;
  onDrawerClose: VoidFunction;
  width: Breakpoint;
};

/**
 * Drawer component for navigation
 */
class Drawer extends React.Component<DrawerProps> {
  state: {
    userMenuAnchorElement: any;
    updatePasswordDialogOpen: boolean;
  } = {
    userMenuAnchorElement: null,
    updatePasswordDialogOpen: false,
  };
  logout() {
    reduxClearAll();
    lshREMOVEAUTH();
    PERSISTOR.purge();
    BrowserNotificationService.setCount(0);
    NavigationService.navigate('/login');
  }
  handleUpdatePassword() {
    this.setState({updatePasswordDialogOpen: true});
    this.handleMenuClose();
  }
  handleLogOut() {
    this.handleMenuClose();
    this.logout();
  }
  handleMenuOpen(event: any) {
    this.setState({userMenuAnchorElement: event.currentTarget});
  }
  handleMenuClose() {
    this.setState({userMenuAnchorElement: null});
  }
  getDepotName(user: ISupplierUserProfile) {
    if (user.isKhulaAdmin) return 'Khula Admin';
    if (user.isAdmin) return 'All Depots';
    if (user?.depots?.length && user.depots?.length > 1)
      return 'Multiple Depots';
    return user.depot?.name + ' Depot';
  }
  render() {
    const {user, width} = this.props;
    const userFullName = user.name + ' ' + user.surname;
    const permissionsService = new PermissionsService(user);
    const isDrawerHidden = width === 'xs' || width === 'sm';
    return (
      <MuiDrawer
        className={'drawer'}
        variant={isDrawerHidden ? 'temporary' : 'permanent'}
        anchor={'left'}
        open={this.props.isDrawerOpen}
        onClose={this.props.onDrawerClose}
      >
        <Hidden smDown>
          <Toolbar />
        </Hidden>
        <Box className={'drawer-container'}>
          <Box className={'user-card-container'}>
            <Card className={'user-card'} variant="outlined">
              <CardActionArea onClick={(e) => this.handleMenuOpen(e)}>
                <CardContent className={'user-card-content'}>
                  <Avatar
                    alt={userFullName}
                    src={user.pictureUrl}
                    className={'avatar'}
                  />
                  <Box ml={'16px'}>
                    <Typography variant="body2">{userFullName}</Typography>
                    <Typography variant="caption">
                      {this.getDepotName(user)}
                    </Typography>
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
            <Menu
              anchorEl={this.state.userMenuAnchorElement}
              keepMounted
              anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
              open={Boolean(this.state.userMenuAnchorElement)}
              onClose={() => this.handleMenuClose()}
            >
              <MenuItem onClick={() => this.handleUpdatePassword()}>
                Update Password
              </MenuItem>
              <MenuItem onClick={() => this.handleLogOut()}>Logout</MenuItem>
            </Menu>
            <UpdatePasswordDialog
              user={user}
              open={this.state.updatePasswordDialogOpen}
              onClose={() => this.setState({updatePasswordDialogOpen: false})}
            />
          </Box>
          <Divider />
          <List className={'drawer-list'}>
            <DrawerListItem
              to={'/'}
              title={'Overview'}
              icon={<AssessmentIcon />}
            />
            <DrawerListItem
              to={'/analytics'}
              title={'Analytics'}
              icon={<PieChartIcon />}
              hidden={!permissionsService.shouldShowAnalytics()}
            />
            <DrawerListItem
              to={'/customers'}
              title={'Customers'}
              icon={<AccountBoxIcon />}
              hidden={!permissionsService.shouldShowCustomers()}
            />
            <DrawerListItem
              to={'/products'}
              title={'Products'}
              icon={<StoreIcon />}
              hidden={!permissionsService.shouldShowProducts()}
            />
            <DrawerListItem
              to={'/inventory'}
              title={'Inventory'}
              icon={<HomeWorkIcon />}
              hidden={!permissionsService.shouldShowInventory()}
            />
            <DrawerListItem
              to={'/quotes'}
              title={'Quotes'}
              icon={<ShoppingCartIcon />}
              hidden={!permissionsService.shouldShowQuotes()}
            />
            <DrawerListItem
              to={'/orders'}
              title={'Orders'}
              icon={<LocalShippingIcon />}
              hidden={!permissionsService.shouldShowOrders()}
            />
            <DrawerListItem
              to={'/programs'}
              title={'Programs'}
              notExact
              icon={<TodayIcon />}
              hidden={!permissionsService.shouldShowPrograms()}
            />
            <DrawerListItem
              to={'/funding'}
              title={'Funding'}
              notExact
              icon={<AccountBalanceIcon />}
              hidden={!permissionsService.shouldShowFundingApplications()}
            />
            <DrawerListItem
              to={'/team'}
              title={'Team'}
              notExact
              icon={<BusinessIcon />}
              hidden={permissionsService.shouldShowCompany()}
            />
            <DrawerListItem
              to={'/company'}
              title={'Company'}
              notExact
              icon={<BusinessIcon />}
              hidden={!permissionsService.shouldShowCompany()}
            />
          </List>
          {(permissionsService.shouldShowPurchaseOrders() ||
            permissionsService.shouldShowOnboard() ||
            permissionsService.shouldShowOrderBundles()) && (
            <>
              <Divider />
              <List className={'drawer-list'}>
                <DrawerListItem
                  to={'/purchase-orders'}
                  title={'Purchase Orders'}
                  icon={<AssignmentIcon />}
                  hidden={!permissionsService.shouldShowPurchaseOrders()}
                />
                <DrawerListItem
                  to={'/onboard'}
                  title={'Onboard Company'}
                  icon={<PersonAddIcon />}
                  hidden={!permissionsService.shouldShowOnboard()}
                />
                <DrawerListItem
                  to={'/order-bundles'}
                  title={'Order Bundles'}
                  icon={<AllInboxIcon />}
                  hidden={!permissionsService.shouldShowOrderBundles()}
                />
              </List>
            </>
          )}
          <Divider />
          <List className={'drawer-list'}>
            <ListItem
              button
              className={'drawer-list-item'}
              onClick={() => this.handleLogOut()}
            >
              <ListItemIcon>
                <ExitToAppIcon />
              </ListItemIcon>
              <Typography variant={'body2'}>Log Out</Typography>
            </ListItem>
          </List>
          <Box flex={1} />
          <Divider />
          <Box className="support-container">
            <Typography variant={'caption'}>Contact us: </Typography>
            <Box mt={1} />
            <Box display="flex" flexDirection="row">
              <PhoneIcon fontSize="small" />
              <Box mr={2} />
              <Typography variant={'caption'}>+27 72 875 5331</Typography>
            </Box>
            <Box mt={1} />
            <Box display="flex" flexDirection="row">
              <EmailIcon fontSize="small" />
              <Box mr={2} />
              <Typography variant={'caption'}>supplier@khula.co.za</Typography>
            </Box>
          </Box>
          <Divider />
          <Box className="copyright-container">
            <Typography variant={'caption'}>
              Copyright © {new Date().getFullYear()} Khula!
            </Typography>
          </Box>
        </Box>
      </MuiDrawer>
    );
  }
}

function DrawerListItem(props: {
  to: string;
  title: string;
  icon: ReactNode;
  notExact?: boolean;
  hidden?: boolean;
}) {
  return (
    <NavLink
      to={props.to}
      className="drawer-list-item"
      exact={!props.notExact}
      activeClassName="active"
      hidden={props.hidden}
    >
      <ListItem button key={props.title} className={'drawer-list-item'}>
        <ListItemIcon>{props.icon}</ListItemIcon>
        <Typography variant={'body2'}>{props.title}</Typography>
      </ListItem>
    </NavLink>
  );
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(withWidth()(Drawer));
