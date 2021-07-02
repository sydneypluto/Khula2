import React from 'react';
import Logo from 'assets/images/Logo.svg';
import {connect} from 'react-redux';
import {ICartItem} from 'constants/interfaces';
import {AppBar, Box, Toolbar, Typography} from '@material-ui/core';

type HeaderProps = {
  cart: Array<ICartItem>;
};

/**
 * Component for platform's header
 */
class Header extends React.Component<HeaderProps> {
  render() {
    return (
      <AppBar position="static" className={'header'} elevation={0}>
        <Toolbar variant="dense">
          {/* <IconButton edge="start" className={classes.menuButton} color="inherit" aria-label="menu">*/}
          {/*  <MenuIcon />*/}
          {/* </IconButton>*/}
          <Box className="logo-container">
            <img src={Logo} alt="logo" />
          </Box>
          <Box className={'title-container'}>
            <Typography variant="h6" color={'textPrimary'}>
              Supplier Dashboard
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    cart: state.cart ? state.cart.cart : [],
  };
};
export default connect(mapStateToProps)(Header);
