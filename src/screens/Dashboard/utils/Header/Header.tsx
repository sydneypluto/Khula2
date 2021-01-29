import React from 'react';
import Logo from 'assets/images/Logo.svg';
import {connect} from 'react-redux';
import {ISupplierUserProfile, ICartItem} from 'constants/interfaces';
import {Paper} from '@material-ui/core';
import {UserProfileImg} from 'components';

type HeaderProps = {
  user: ISupplierUserProfile;
  cart: Array<ICartItem>;
};

/**
 * Component for platform's header
 */
class Header extends React.Component<HeaderProps> {
  render() {
    const {user} = this.props;
    return (
      <Paper className="header-container">
        <div className="header-contents">
          <div className="header-left">
            <div className="logo">
              <img src={Logo} alt="logo" />
            </div>
          </div>
          <div className="links">
            <div className="links-ic"></div>
            <div className="profile-container">
              <span className="profile-name">
                {user.name} {user.surname} |{' '}
                {user.canViewOrdersAcrossAllDepots
                  ? 'Nulandis'
                  : user.depot?.name}
              </span>
              <UserProfileImg src={user.pictureUrl} size={30} />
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
    cart: state.cart ? state.cart.cart : [],
  };
};
export default connect(mapStateToProps)(Header);
