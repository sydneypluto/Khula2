import React from 'react'
import Logo from 'assets/images/Logo.svg'
import { connect } from 'react-redux';
import { ISupplierUserProfile, ICartItem } from 'constants/interfaces';
import { raTOGGLE_SIDEPANEL } from 'appredux/actions';
import { SIDE_PANEL_VIEW } from 'constants/index';
import {Paper} from "@material-ui/core";

type HeaderProps = {
  user: ISupplierUserProfile
  cart: Array<ICartItem>
}
class Header extends React.Component<HeaderProps> {
  state: {
    profilePicture: string
  } = {
    profilePicture: ""
  }
  componentDidMount() {
    this.setState({profilePicture: this.props.user.pictureUrl})
  }
  onError() {
      this.setState({ profilePicture: `http://khula.co.za/images/user.png` })
  }

  render() {
    const { user, cart } = this.props
    const { profilePicture } = this.state
    return (
      <Paper className="header-container">
        <div className="header-contents">
          <div className="header-left">
            <div className="logo">
              <img src={Logo} alt="logo" />
            </div>
          </div>
          <div className="links">
            <div className="links-ic">
              {/*<div className="icon-container">*/}
              {/*  <span className="icon icon-voucher" onClick={()=>null}/>*/}
              {/*</div>*/}
              {/*<div className="icon-container">*/}
              {/*  {cart.length>0 && <div className="badge">{cart.length}</div>}*/}
              {/*  <span className="icon icon-cart" onClick={()=>raTOGGLE_SIDEPANEL(true,{panelType:SIDE_PANEL_VIEW.CART})}/>*/}
              {/*</div>*/}
            </div>
            <div className="profile-container">
              <span className="profile-name">{user.name} {user.surname}</span>
              <img className="profile-ic" src={profilePicture} alt="user-profile" onError={(e) => this.onError()}/>
            </div>
          </div>
        </div>
      </Paper>
    )
  }
}


function mapStateToProps(state: any) {
  return ({
    user: state.user,
    cart: state.cart?state.cart.cart:[],
  });
}
export default connect(mapStateToProps)(Header)