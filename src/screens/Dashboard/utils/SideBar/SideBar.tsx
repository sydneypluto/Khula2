import React, {ReactNode} from 'react';
import {reduxClearAll} from 'appredux/actions';
import {lshREMOVEAUTH} from 'services/LocalStorageService';
import NavigationService from 'services/NavigationService';
import {
  Box,
  Card,
  Divider,
  Drawer,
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
} from '@material-ui/core';
import {ISupplierUserProfile} from 'constants/interfaces';
import {connect} from 'react-redux';
import AssessmentIcon from '@material-ui/icons/Assessment';
import DescriptionIcon from '@material-ui/icons/Description';
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import PieChartIcon from '@material-ui/icons/PieChart';
import EmailIcon from '@material-ui/icons/Email';
import PhoneIcon from '@material-ui/icons/Phone';
import AccountBoxIcon from '@material-ui/icons/AccountBox';
import LocalShippingIcon from '@material-ui/icons/LocalShipping';
import BusinessIcon from '@material-ui/icons/Business';
import ShoppingCartIcon from '@material-ui/icons/ShoppingCart';
import PersonAddIcon from '@material-ui/icons/PersonAdd';
import {NavLink} from 'react-router-dom';
import {UpdatePasswordDialog} from 'components/UpdatePasswordDialog/UpdatePasswordDialog';
import {PERSISTOR} from 'appredux/index';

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
    userMenuAnchorElement: any;
    updatePasswordDialogOpen: boolean;
  } = {
    sidebarOpen: false,
    userMenuAnchorElement: null,
    updatePasswordDialogOpen: false,
  };
  logout() {
    reduxClearAll();
    lshREMOVEAUTH();
    PERSISTOR.purge();
    NavigationService.navigate('/login');
  }
  toggle() {
    if (this.props.toggle) {
      this.props.toggle();
    }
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
  render() {
    const {user} = this.props;
    const userFullName = user.name + ' ' + user.surname;
    const depotName = user.isAdmin ? 'All Depots' : user.depot?.name + ' Depot';
    const permissions = user.permissions || {};
    return (
      <Drawer className={'drawer'} variant="permanent">
        <Toolbar />
        <Box className={'drawer-container'}>
          {/* <Box className={'website-name-container'}>*/}
          {/*  <Typography variant="subtitle1">Supplier Dashboard</Typography>*/}
          {/* </Box>*/}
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
                    <Typography variant="caption">{depotName}</Typography>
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
            {/* // todo custom overview for non AECI suppliers*/}
            <DrawerListItem
              to={'/'}
              title={'Overview'}
              icon={<AssessmentIcon />}
            />
            {permissions.viewAnalytics && (
              <DrawerListItem
                to={'/analytics'}
                title={'Analytics'}
                icon={<PieChartIcon />}
              />
            )}
            {(permissions.manageDepotCustomers ||
              permissions.manageCompanyCustomers ||
              permissions.manageAllCustomers) && (
              <DrawerListItem
                to={'/customers'}
                title={'Customers'}
                icon={<AccountBoxIcon />}
              />
            )}
            {(permissions.manageCompanyProducts ||
              permissions.manageAllProducts) && (
              <DrawerListItem
                to={'/products'}
                title={'Products'}
                icon={<ShoppingCartIcon />}
              />
            )}
            {(permissions.manageDepotQuotes ||
              permissions.manageCompanyQuotes ||
              permissions.manageAllQuotes) && (
              <DrawerListItem
                to={'/quotes'}
                title={'Quotes'}
                icon={<DescriptionIcon />}
              />
            )}
            {(permissions.manageDepotOrders ||
              permissions.manageCompanyOrders ||
              permissions.manageAllOrders) && (
              <DrawerListItem
                to={'/orders'}
                title={'Orders'}
                icon={<LocalShippingIcon />}
              />
            )}
            {!permissions.manageCompany && !permissions.manageAllCompanies && (
              <DrawerListItem
                to={'/team'}
                title={'Team'}
                notExact
                icon={<BusinessIcon />}
              />
            )}
            {(permissions.manageCompany || permissions.manageAllCompanies) && (
              <DrawerListItem
                to={'/company'}
                title={'Company'}
                notExact
                icon={<BusinessIcon />}
              />
            )}
            {permissions.onboardSuppliers && (
              <DrawerListItem
                to={'/onboard'}
                title={'Onboard'}
                icon={<PersonAddIcon />}
              />
            )}
          </List>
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
          {/* <Box className="partnership-container">*/}
          {/*  <Box className="aeci-logo-container">*/}
          {/*    <img src={aeciLogo} alt={'AECI Plant Health'} />*/}
          {/*  </Box>*/}
          {/*  <Box>*/}
          {/*    <Typography variant={'body2'}>In partnership with</Typography>*/}
          {/*    <Typography variant={'body2'}>AECI Plant Health</Typography>*/}
          {/*  </Box>*/}
          {/* </Box>*/}
          {/* <Divider />*/}
          <Box className="copyright-container">
            <Typography variant={'caption'}>
              Copyright © {new Date().getFullYear()} Khula!
            </Typography>
          </Box>
        </Box>
      </Drawer>
    );
  }
}

function DrawerListItem(props: {
  to: string;
  title: string;
  icon: ReactNode;
  notExact?: boolean;
}) {
  return (
    <NavLink
      to={props.to}
      className="drawer-list-item"
      exact={!props.notExact}
      activeClassName="active"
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
export default connect(mapStateToProps)(Sidebar);
