import React from 'react';
import {ISupplierUserProfile} from 'constants/interfaces';
import {Button} from '@material-ui/core';
import AddIcon from '@material-ui/icons/Add';
import LocalShippingIcon from '@material-ui/icons/LocalShipping';
import {Link} from 'react-router-dom';
import {OrderStatsCard} from 'screens/Dashboard/Overview/OrderStatsCard';
import {OrderCountCard} from 'screens/Dashboard/Overview/OrderCountCard';
import {connect} from 'react-redux';

const bannerImage = require('assets/images/overview-banner.png');
const aeciLogo = require('assets/images/aeci_logo.png');

/**
 * Component screen for overview
 */
type UserDetails = {
  user: ISupplierUserProfile;
};

class Overview extends React.Component<UserDetails> {
  render() {
    const {user} = this.props;
    return (
      <div className="overview-container roboto">
        {/* todo make responsive*/}
        <div className="overview-banner-container">
          <div className="overview-banner-img">
            <img src={bannerImage} alt={'banner'} />
          </div>
          <div className="overview-banner-main-container row">
            <div className="overview-banner-text-container">
              <div className="overview-banner-title">
                Welcome to the Khula supplier dashboard
              </div>
              <div className="overview-banner-subtitle">
                We are alpha testing, which means we will be gathering as much
                critical feedback as possible to build the best possible
                platform for you.
              </div>
              <div className="overview-banner-subtitle">
                You can contact us at any time on supplier@khula.co.za or +27 72
                875 5331
              </div>
            </div>
            <div className="overview-banner-partnership-container">
              <div className="overview-banner-partnership-img">
                <img src={aeciLogo} alt={'AECI Plant Health'} />
              </div>
              <div className="overview-banner-subtitle">
                In partnership with AECI Plant Health
              </div>
            </div>
          </div>
        </div>
        <div className="overview-body-container page-container">
          <div className="overview-title">Welcome to your KHULA Dashboard</div>
          <div className="summary-stats row">
            <div className="k-col-6" style={{marginRight: '1rem'}}>
              <OrderStatsCard {...user.statistics} />
            </div>
            <div className="k-col-6">
              <OrderCountCard {...user.statistics} />
            </div>
          </div>
          <div className="overview-subtitle">Quick Links</div>
          <div className="quick-links row">
            <Link to="/my-team" style={{textDecoration: 'none'}}>
              <Button variant="contained" startIcon={<AddIcon />}>
                Add Team Member
              </Button>
            </Link>
            <Link to="/orders" style={{textDecoration: 'none'}}>
              <Button variant="contained" startIcon={<LocalShippingIcon />}>
                Orders
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(Overview);
