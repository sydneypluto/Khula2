import React from 'react';
import Logo from 'assets/images/Logo.svg';
import {connect} from 'react-redux';
import {ISupplierUserProfile, ICartItem} from 'constants/interfaces';
import {Paper} from '@material-ui/core';

type HeaderProps = {
  user: ISupplierUserProfile;
  cart: Array<ICartItem>;
};

/**
 * Component for platform's header
 */
class Header extends React.Component<HeaderProps> {
  state: {
    profilePicture: string;
  } = {
    profilePicture: '',
  };
  componentDidMount() {
    this.setState({profilePicture: this.props.user.pictureUrl});
  }
  onError() {
    this.setState({profilePicture: `http://khula.co.za/images/user.png`});
  }

  render() {
    const {user} = this.props;
    const {profilePicture} = this.state;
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
                {user.name} {user.surname}
              </span>
              <img
                className="profile-ic"
                src={profilePicture}
                alt="user-profile"
                onError={() => this.onError()}
              />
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
