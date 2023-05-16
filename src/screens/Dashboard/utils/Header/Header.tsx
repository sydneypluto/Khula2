import React from 'react';
import Logo from 'assets/images/Logo.svg';
import {connect} from 'react-redux';
import {ISupplierUserProfile} from 'constants/interfaces';
import {
  AppBar,
  Box,
  Hidden,
  IconButton,
  Toolbar,
  Typography,
} from '@material-ui/core';
import {HeaderNotifications} from 'components/HeaderNotifications/HeaderNotifications';
import MenuIcon from '@material-ui/icons/Menu';

type HeaderProps = {
  user: ISupplierUserProfile;
  onMenuClick: VoidFunction;
};

/**
 * Component for platform's header
 */
class Header extends React.Component<HeaderProps> {
  render() {
    const companyImage = this.props.user.company?.image;
    const companyName = this.props.user.brand?.name;
    return (
      <AppBar position="static" className={'header'} elevation={0}>
        <Toolbar variant="dense">
          <Hidden mdUp>
            <Box mr={0.5} ml={-2}>
              <IconButton title="menu" onClick={this.props.onMenuClick}>
                <MenuIcon fontSize={'small'} />
              </IconButton>
            </Box>
          </Hidden>
          <Box className="logo-container">
            <img src={Logo} alt="logo" />
          </Box>
          <Box className="header-padding" />
          <Hidden xsDown>
            <Box className="title-container">
              <Typography variant="h6" color={'textPrimary'}>
                Supplier Dashboard
              </Typography>
            </Box>
          </Hidden>
          <Box mr={0.5}>
            <HeaderNotifications />
          </Box>
          {companyImage && (
            <Box className="company-logo-container" title={companyName}>
              <img src={companyImage} alt="" />
            </Box>
          )}
          {!companyImage && (
            <Typography variant="subtitle1" color={'textPrimary'}>
              {companyName}
            </Typography>
          )}
        </Toolbar>
      </AppBar>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Header);
