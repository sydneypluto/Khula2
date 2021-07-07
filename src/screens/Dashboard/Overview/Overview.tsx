import React from 'react';
import {ISupplierUserProfile} from 'constants/interfaces';
import {Button, Typography, Box, Grid} from '@material-ui/core';
import LocalShippingIcon from '@material-ui/icons/LocalShipping';
import DescriptionIcon from '@material-ui/icons/Description';
import PeopleIcon from '@material-ui/icons/People';
import {Link} from 'react-router-dom';
import {OrderStatsCard} from 'screens/Dashboard/Overview/OrderStatsCard';
import {OrderCountCard} from 'screens/Dashboard/Overview/OrderCountCard';
import {connect} from 'react-redux';

// const bannerImage = require('assets/images/overview-banner.png');
// const aeciLogo = require('assets/images/aeci_logo.png');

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
        <Typography variant="subtitle1">Overview</Typography>
        <Typography variant="h4">{getGreeting(user.name)}</Typography>
        <Typography variant="body2" className="page-title">
          {"Here's what's happening today"}
        </Typography>
        <Box className="overview-body-container ">
          <Box mb={2}>
            <Typography variant="subtitle1">Orders</Typography>
          </Box>
          <Grid container spacing={2} className="summary-stats">
            <Grid item xs={6}>
              <OrderStatsCard {...user.statistics} />
            </Grid>
            <Grid item xs={6}>
              <OrderCountCard {...user.statistics} />
            </Grid>
          </Grid>
          <Box mb={2}>
            <Typography variant="subtitle1">Quotes</Typography>
          </Box>
          <Grid container spacing={2} className="summary-stats">
            <Grid item xs={6}>
              <OrderStatsCard {...user.statistics} />
            </Grid>
            <Grid item xs={6}>
              <OrderCountCard {...user.statistics} />
            </Grid>
          </Grid>
          <Box mb={2} mt={4}>
            <Typography variant="subtitle1">Quick Links</Typography>
          </Box>
          <div className="quick-links row">
            <Box>
              <Link to="/my-team">
                <Button variant="outlined" startIcon={<PeopleIcon />}>
                  Add Team Member
                </Button>
              </Link>
            </Box>
            <Box mx={2}>
              <Link to="/orders">
                <Button variant="outlined" startIcon={<LocalShippingIcon />}>
                  View Orders
                </Button>
              </Link>
            </Box>
            <Box>
              <Link to="/quotes">
                <Button variant="outlined" startIcon={<DescriptionIcon />}>
                  View Quotes
                </Button>
              </Link>
            </Box>
          </div>
        </Box>
      </div>
    );
  }
}

function getGreeting(userFirstName: string) {
  const currHour = new Date().getHours();
  if (currHour < 12) {
    return 'Good Morning, ' + userFirstName;
  } else if (currHour < 18) {
    return 'Good Afternoon, ' + userFirstName;
  } else {
    return 'Good Evening, ' + userFirstName;
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(Overview);
