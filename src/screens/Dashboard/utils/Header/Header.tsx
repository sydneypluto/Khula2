import React from 'react';
import Logo from 'assets/images/Logo.svg';
import {connect} from 'react-redux';
import {ICartItem, ISupplierUserProfile} from 'constants/interfaces';
import {AppBar, Box, Toolbar, Typography} from '@material-ui/core';
import {HeaderNotifications} from 'components/HeaderNotifications/HeaderNotifications';

type HeaderProps = {
  user: ISupplierUserProfile;
  cart: Array<ICartItem>;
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
          {/* <IconButton edge="start" className={classes.menuButton} color="inherit" aria-label="menu">*/}
          {/*  <MenuIcon />*/}
          {/* </IconButton>*/}
          <Box className="logo-container">
            <img src={Logo} alt="logo" />
          </Box>
          <Box className="header-padding" />
          <Box className="title-container">
            <Typography variant="h6" color={'textPrimary'}>
              Supplier Dashboard
            </Typography>
          </Box>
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
    cart: state.cart ? state.cart.cart : [],
  };
};
export default connect(mapStateToProps)(Header);
