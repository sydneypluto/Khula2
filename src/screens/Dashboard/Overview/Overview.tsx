import React from 'react';
import {IDepotStatistics, ISupplierUserProfile} from 'constants/interfaces';
import {Button, Typography, Box, Grid} from '@material-ui/core';
import LocalShippingIcon from '@material-ui/icons/LocalShipping';
import DescriptionIcon from '@material-ui/icons/Description';
import PeopleIcon from '@material-ui/icons/People';
import {Link} from 'react-router-dom';
import {OrderStatsCard} from 'screens/Dashboard/Overview/OrderStatsCard';
import {
  OrderCountCard,
  QuoteCountCard,
} from 'screens/Dashboard/Overview/OrderCountCard';
import {connect} from 'react-redux';
import {apiGetDepotStatistics} from 'constants/Api';
import moment from 'moment';
import {Skeleton} from '@material-ui/lab';
import InviteCodePanel from '../Customers/InviteCodePanel/InviteCodePanel';
import AuthenticatedUserService from 'services/AuthenticatedUserService';
import {PermissionsService} from 'services/PermissionsService';

const startOfToday = moment().startOf('day').toDate();
const endOfToday = moment().endOf('day').toDate();
const startOfYesterday = moment().subtract(1, 'day').startOf('day').toDate();
const endOfYesterday = moment().subtract(1, 'day').endOf('day').toDate();
const startOfThisWeek = moment().startOf('week').toDate();
const endOfThisWeek = moment().endOf('week').toDate();
const startOfLastWeek = moment().subtract(1, 'week').startOf('week').toDate();
const endOfLastWeek = moment().subtract(1, 'week').endOf('week').toDate();
const startOfThisMonth = moment().startOf('month').toDate();
const endOfThisMonth = moment().endOf('month').toDate();
const startOfLastMonth = moment()
  .subtract(1, 'month')
  .startOf('month')
  .toDate();
const endOfLastMonth = moment().subtract(1, 'month').endOf('month').toDate();
const startOfAllTime = moment('2017-01-01T00:00:00').toDate();

/**
 * Component screen for overview
 */
type UserDetails = {
  user: ISupplierUserProfile;
};

class Overview extends React.Component<UserDetails> {
  state: {
    isLoading?: boolean;
    todayStats?: IDepotStatistics;
    yesterdayStats?: IDepotStatistics;
    thisWeekStats?: IDepotStatistics;
    lastWeekStats?: IDepotStatistics;
    thisMonthStats?: IDepotStatistics;
    lastMonthStats?: IDepotStatistics;
    allTimeStats?: IDepotStatistics;
  } = {};

  componentDidMount() {
    const permissionsService = new PermissionsService(this.props.user);
    if (!permissionsService.shouldShowAnalytics()) return;
    this.setState({isLoading: true}, () => {
      const promises = [
        this.loadPeriodStats(startOfToday, endOfToday, 'todayStats'),
        this.loadPeriodStats(
          startOfYesterday,
          endOfYesterday,
          'yesterdayStats',
        ),
        this.loadPeriodStats(startOfThisWeek, endOfThisWeek, 'thisWeekStats'),
        this.loadPeriodStats(startOfLastWeek, endOfLastWeek, 'lastWeekStats'),
        this.loadPeriodStats(
          startOfThisMonth,
          endOfThisMonth,
          'thisMonthStats',
        ),
        this.loadPeriodStats(
          startOfLastMonth,
          endOfLastMonth,
          'lastMonthStats',
        ),
        this.loadPeriodStats(startOfAllTime, endOfToday, 'allTimeStats'),
      ];
      Promise.all(promises)
        .catch((err) => {
          console.error('Failed to fetch depot statistics', err);
          alert(
            'Failed to fetch overview at the moment. Please try again later',
          );
        })
        .then(() => this.setState({isLoading: false}));
    });
  }

  loadPeriodStats(
    startDate: Date,
    endDate: Date,
    stateField: string,
  ): Promise<void> {
    return apiGetDepotStatistics(startDate, endDate).then((stats) =>
      this.setState({[stateField]: stats}),
    );
  }

  render() {
    const {
      isLoading,
      lastMonthStats,
      lastWeekStats,
      thisMonthStats,
      thisWeekStats,
      todayStats,
      yesterdayStats,
      allTimeStats,
    } = this.state;
    const {user} = this.props;
    const permissionsService = new PermissionsService(this.props.user);
    const teamLink = this.props.user.isAdmin ? '/company/team' : '/team';

    return (
      <div className="overview-container roboto">

        {/*{permissionsService.shouldShowCustomers() &&* /}
        {/*  AuthenticatedUserService.getInvitationCode()?.length > 0 && (*/}
        {/*    <InviteCodePanel notInCustomers />*/}
        {/*  )}*/}

        <Typography variant="subtitle1">Overview</Typography>
        <Typography variant="h4">{getGreeting(user.name)}</Typography>
        <Typography
          variant="body2"
          className="page-title"
          hidden={!permissionsService.shouldShowAnalytics()}
        >
          {"Here's what's happening today"}
        </Typography>
        <Box className="overview-body-container">
          <Box
            className="orders-overview"
            hidden={!permissionsService.shouldShowOrders()}
          >
            <Box mb={2}>
              <Typography variant="subtitle1">Orders</Typography>
            </Box>
            <Grid container spacing={2} className="summary-stats">
              <Grid item xs={6}>
                {isLoading ? (
                  <StyledSkeleton height={145} />
                ) : (
                  <OrderStatsCard
                    link={'/orders'}
                    today={todayStats?.invoicesCount || 0}
                    yesterday={yesterdayStats?.invoicesCount || 0}
                    thisWeek={thisWeekStats?.invoicesCount || 0}
                    lastWeek={lastWeekStats?.invoicesCount || 0}
                    thisMonth={thisMonthStats?.invoicesCount || 0}
                    lastMonth={lastMonthStats?.invoicesCount || 0}
                  />
                )}
              </Grid>
              <Grid item xs={6}>
                {isLoading ? (
                  <StyledSkeleton height={125} />
                ) : (
                  <OrderCountCard
                    numToFulfil={
                      allTimeStats?.paidAndIncompleteInvoicesCount || 0
                    }
                    numPaid={todayStats?.paidInvoicesCount || 0}
                    numUnpaid={todayStats?.unpaidInvoicesCount || 0}
                  />
                )}
              </Grid>
            </Grid>
          </Box>
          <Box
            className="quotes-overview"
            hidden={!permissionsService.shouldShowQuotes()}
          >
            <Box mb={2}>
              <Typography variant="subtitle1">Quotes</Typography>
            </Box>
            <Grid container spacing={2} className="summary-stats">
              <Grid item xs={6}>
                {isLoading ? (
                  <StyledSkeleton height={145} />
                ) : (
                  <OrderStatsCard
                    link={'/quotes'}
                    today={todayStats?.quotesCount || 0}
                    yesterday={yesterdayStats?.quotesCount || 0}
                    thisWeek={thisWeekStats?.quotesCount || 0}
                    lastWeek={lastWeekStats?.quotesCount || 0}
                    thisMonth={thisMonthStats?.quotesCount || 0}
                    lastMonth={lastMonthStats?.quotesCount || 0}
                  />
                )}
              </Grid>
              <Grid item xs={6}>
                {isLoading ? (
                  <StyledSkeleton height={125} />
                ) : (
                  <QuoteCountCard
                    numPending={allTimeStats?.activePendingQuotesCount || 0}
                    numRejected={todayStats?.rejectedQuotesCount || 0}
                    numAccepted={todayStats?.completeQuotesCount || 0}
                  />
                )}
              </Grid>
            </Grid>
          </Box>
          <Box mb={2} mt={4}>
            <Typography variant="subtitle1">Quick Links</Typography>
          </Box>
          <div className="quick-links row">
            <Box>
              <Link to={teamLink}>
                <Button variant="outlined" startIcon={<PeopleIcon />}>
                  Add Team Member
                </Button>
              </Link>
            </Box>
            <Box mx={2} hidden={!permissionsService.shouldShowOrders()}>
              <Link to="/orders">
                <Button variant="outlined" startIcon={<LocalShippingIcon />}>
                  View Orders
                </Button>
              </Link>
            </Box>
            <Box>
              <Link
                to="/quotes"
                hidden={!permissionsService.shouldShowQuotes()}
              >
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

function StyledSkeleton(props: {height: number}) {
  return (
    <Skeleton variant="rect" height={props.height} style={{borderRadius: 8}} />
  );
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
