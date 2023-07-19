import React, {useEffect, useState} from 'react';
import {
  IDepotStatistics,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {
  Box,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  makeStyles,
  MenuItem,
  Paper,
  Select,
  Typography,
} from '@material-ui/core';
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker,
} from '@material-ui/pickers';
import MomentUtils from '@date-io/moment';
import moment, {Moment} from 'moment';
import {_NumberWithSpaces} from 'constants/index';
import {apiGetDepotStatistics} from 'constants/Api';
import {PermissionsService} from 'services/PermissionsService';
import {connect} from 'react-redux';
import {
  FunnelChartAnalytics,
  FunnelChartData,
} from 'screens/Dashboard/Analytics/FunnelChartAnalytics';
import {PieChartGraph} from 'screens/Dashboard/Analytics/PieChartAnalytics';
import {
  LineChartAnalytics,
  LineChartData,
} from 'screens/Dashboard/Analytics/LineChartAnalytics';

enum DateRange {
  NONE,
  CUSTOM,
  TODAY,
  THIS_WEEK,
  THIS_MONTH,
  THIS_YEAR,
  LAST_7_DAYS,
  LAST_30_DAYS,
  ALL_TIME,
}

type AnalyticsProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

function Analytics(props: AnalyticsProps) {
  const [dateRangeId, setDateRangeId] = useState<DateRange>(
    DateRange.THIS_MONTH,
  );
  const [startDate, setStartDate] = useState<Moment | null>();
  const [endDate, setEndDate] = useState<Moment | null>();
  const [stats, setStats] = useState<IDepotStatistics>();

  useEffect(() => {
    apiGetDepotStatistics(startDate?.toDate(), endDate?.toDate())
      .then(setStats)
      .catch((err) => {
        console.error('Failed to fetch depot statistics', err);
        alert(
          'Failed to fetch analytics at the moment. Please try again later',
        );
      });
  }, [startDate, endDate]);

  useEffect(() => {
    switch (dateRangeId) {
      case DateRange.TODAY: {
        setStartDate(moment().startOf('day'));
        setEndDate(moment().endOf('day'));
        break;
      }
      case DateRange.THIS_WEEK: {
        setStartDate(moment().startOf('week'));
        setEndDate(moment().endOf('week'));
        break;
      }
      case DateRange.THIS_MONTH: {
        setStartDate(moment().startOf('month'));
        setEndDate(moment().endOf('month'));
        break;
      }
      case DateRange.THIS_YEAR: {
        setStartDate(moment().startOf('year'));
        setEndDate(moment().endOf('year'));
        break;
      }
      case DateRange.LAST_7_DAYS: {
        setStartDate(moment().subtract(7, 'days').startOf('day'));
        setEndDate(moment().endOf('day'));
        break;
      }
      case DateRange.LAST_30_DAYS: {
        setStartDate(moment().subtract(30, 'days').startOf('day'));
        setEndDate(moment().endOf('day'));
        break;
      }
      case DateRange.ALL_TIME: {
        setStartDate(moment('2017-01-01T00:00:00'));
        setEndDate(moment().endOf('day'));
        break;
      }
    }
  }, [dateRangeId]);

  const handleSetStartDate = (moment: Moment | null) => {
    setDateRangeId(DateRange.CUSTOM);
    setStartDate(moment);
  };
  const handleSetEndDate = (moment: Moment | null) => {
    setDateRangeId(DateRange.CUSTOM);
    setEndDate(moment);
  };

  const permissionsService = new PermissionsService(props.user);

  return (
    <div className="analytics-container page-container roboto">
      <div className="header-container">
        <Typography variant="h5" className="page-title">
          Analytics
        </Typography>
        <MuiPickersUtilsProvider utils={MomentUtils}>
          <Grid container spacing={1}>
            <Grid item xs={12} sm={4} md={3}>
              <FormControl
                className="date-range-select"
                variant="outlined"
                fullWidth
              >
                <InputLabel id="date-range-select-label">Date Range</InputLabel>
                <Select
                  labelId="date-range-select-label"
                  id="date-range-select"
                  label="Date Range"
                  value={dateRangeId}
                  onChange={(event: any) => setDateRangeId(event.target.value)}
                  fullWidth
                >
                  <MenuItem value={DateRange.NONE}>Select Date Range</MenuItem>
                  <MenuItem value={DateRange.CUSTOM}>
                    Custom Date Range
                  </MenuItem>
                  <MenuItem value={DateRange.TODAY}>Today</MenuItem>
                  <MenuItem value={DateRange.THIS_WEEK}>This Week</MenuItem>
                  <MenuItem value={DateRange.THIS_MONTH}>This Month</MenuItem>
                  <MenuItem value={DateRange.THIS_YEAR}>This Year</MenuItem>
                  <MenuItem value={DateRange.LAST_7_DAYS}>Last 7 Days</MenuItem>
                  <MenuItem value={DateRange.LAST_30_DAYS}>
                    Last 30 Days
                  </MenuItem>
                  <MenuItem value={DateRange.ALL_TIME}>All Time</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <KeyboardDatePicker
                autoOk
                variant="inline"
                inputVariant="outlined"
                label="Start Date"
                format="DD/MM/yyyy"
                value={startDate}
                onChange={handleSetStartDate}
                className={'date-picker'}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <KeyboardDatePicker
                autoOk
                variant="inline"
                inputVariant="outlined"
                label="End Date"
                format="DD/MM/yyyy"
                value={endDate}
                onChange={handleSetEndDate}
                className={'date-picker'}
                fullWidth
              />
            </Grid>
          </Grid>
        </MuiPickersUtilsProvider>
        <Box mt={3}>
          <Divider />
        </Box>
      </div>
      {!stats ? (
        <Box pt={2} display="flex" justifyContent="center">
          <CircularProgress color="primary" size={24} thickness={6} />
        </Box>
      ) : (
        <Box className="body-container">
          <Grid container spacing={2}>
            <Grid item xs={12} lg={6}>
              <Paper className="analytics-card" variant="outlined">
                <Typography variant="subtitle1" gutterBottom>
                  Sales Conversion Funnel (#)
                </Typography>
                <Box className="chart-container" mt={1}>
                  <FunnelChartAnalytics data={salesFunnelCountData(stats)} />
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} lg={6}>
              <Paper className="analytics-card" variant="outlined">
                <Typography variant="subtitle1" gutterBottom>
                  Sales Conversion Funnel (R)
                </Typography>
                <Box className="chart-container" mt={1}>
                  <FunnelChartAnalytics data={salesFunnelValueData(stats)} />
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} lg={6}>
              <Paper className="analytics-card" variant="outlined">
                <Typography variant="subtitle1" gutterBottom>
                  Quotes
                </Typography>
                <Box className="chart-container">
                  <PieChartGraph data={quoteTypeData(stats)} />
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} lg={6}>
              <Paper className="analytics-card" variant="outlined">
                <Typography variant="subtitle1" gutterBottom>
                  Orders
                </Typography>
                <Box className="chart-container">
                  <PieChartGraph data={orderTypeData(stats)} />
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} lg={6}>
              <Paper className="analytics-card" variant="outlined">
                <Typography variant="subtitle1">Store Views</Typography>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  The number of times the supplier store has been engaged with
                </Typography>
                <Box className="chart-container" mt={1}>
                  <LineChartAnalytics data={storeViewsData()} />
                </Box>
              </Paper>
            </Grid>
          </Grid>
          {permissionsService.shouldShowOrders() && (
            <>
              <Grid container spacing={3}>
                <StatCard
                  heading={'Order Total'}
                  value={'R ' + _NumberWithSpaces(stats.invoicesTotal)}
                  primary
                  wide
                />
                <StatCard
                  heading={'Orders'}
                  value={stats.invoicesCount.toString()}
                  wide
                />
                <StatCard
                  heading={'Paid Orders Total'}
                  value={'R ' + _NumberWithSpaces(stats.paidInvoicesTotal)}
                />
                <StatCard
                  heading={'Paid Orders'}
                  value={stats.paidInvoicesCount.toString()}
                />
                <StatCard
                  heading={'Completed Orders Total'}
                  value={'R ' + _NumberWithSpaces(stats.completedInvoicesTotal)}
                />
                <StatCard
                  heading={'Complete Orders'}
                  value={stats.completedInvoicesCount.toString()}
                />
                <StatCard
                  heading={'Unpaid Orders Total'}
                  value={'R ' + _NumberWithSpaces(stats.unpaidInvoicesTotal)}
                />
                <StatCard
                  heading={'Unpaid Orders'}
                  value={stats.unpaidInvoicesCount.toString()}
                />
                <StatCard
                  heading={'Incomplete Orders Total'}
                  value={
                    'R ' + _NumberWithSpaces(stats.incompleteInvoicesTotal)
                  }
                />
                <StatCard
                  heading={'Incomplete Orders'}
                  value={stats.incompleteInvoicesCount.toString()}
                />
              </Grid>
              <Box mt={6} />
            </>
          )}
          {permissionsService.shouldShowQuotes() && (
            <>
              <Grid
                container
                spacing={3}
                hidden={!permissionsService.shouldShowQuotes()}
              >
                <StatCard
                  heading={'Quotes Total'}
                  value={'R ' + _NumberWithSpaces(stats.quotesTotal)}
                  primary
                  wide
                />
                <StatCard
                  heading={'Quotes'}
                  value={stats.quotesCount.toString()}
                  wide
                />
                <StatCard
                  heading={'Pending Quotes Total'}
                  value={'R ' + _NumberWithSpaces(stats.pendingQuotesTotal)}
                />
                <StatCard
                  heading={'Pending Quotes Orders'}
                  value={stats.pendingQuotesCount.toString()}
                />
                <StatCard
                  heading={'Complete Quotes Total'}
                  value={'R ' + _NumberWithSpaces(stats.completeQuotesTotal)}
                />
                <StatCard
                  heading={'Complete Quotes'}
                  value={stats.completeQuotesCount.toString()}
                />
                <StatCard
                  heading={'Expired Quotes Total'}
                  value={'R ' + _NumberWithSpaces(stats.expiredQuotesTotal)}
                />
                <StatCard
                  heading={'Expired Quotes'}
                  value={stats.expiredQuotesCount.toString()}
                />
                <StatCard
                  heading={'Rejected Quotes Total'}
                  value={'R ' + _NumberWithSpaces(stats.rejectedQuotesTotal)}
                />
                <StatCard
                  heading={'Rejected Quotes'}
                  value={stats.rejectedQuotesCount.toString()}
                />
              </Grid>
            </>
          )}
        </Box>
      )}
    </div>
  );
}

function StatCard(props: {
  heading: string;
  value: string;
  primary?: boolean;
  wide?: boolean;
}) {
  const useStyles = makeStyles((theme) => ({
    paper: {
      padding: theme.spacing(3),
      color: theme.palette.text.primary,
      borderRadius: '16px',
    },
    primaryPaper: {
      padding: theme.spacing(3),
      color: 'white',
      borderRadius: '16px',
      background: 'linear-gradient(214deg, #69B373 1%, #3E7D40 89%)',
      borderWidth: 0,
    },
  }));
  const classes = useStyles();
  return (
    <Grid item xs={props.wide ? 6 : 3}>
      <Paper
        className={props.primary ? classes.primaryPaper : classes.paper}
        variant="outlined"
      >
        <Typography variant="subtitle1" gutterBottom>
          {props.heading}
        </Typography>
        <Typography variant="h6" gutterBottom>
          {props.value}
        </Typography>
      </Paper>
    </Grid>
  );
}

const salesFunnelCountData = (stats: IDepotStatistics) => {
  const data: FunnelChartData = [
    {
      name: 'Quotes',
      value: stats.quotesCount,
      valueFormatted: stats.quotesCount,
    },
    {
      name: 'Orders',
      value: stats.invoicesCount,
      valueFormatted: stats.invoicesCount,
    },
    {
      name: 'Paid',
      value: stats.paidInvoicesCount,
      valueFormatted: stats.paidInvoicesCount,
    },
  ];
  return data;
};

const salesFunnelValueData = (stats: IDepotStatistics) => {
  const data: FunnelChartData = [
    {
      name: 'Quotes',
      value: stats.quotesTotal,
      valueFormatted: `R ${_NumberWithSpaces(stats.quotesTotal)}`,
    },
    {
      name: 'Orders',
      value: stats.invoicesTotal,
      valueFormatted: `R ${_NumberWithSpaces(stats.invoicesTotal)}`,
    },
    {
      name: 'Paid',
      value: stats.paidInvoicesTotal,
      valueFormatted: `R ${_NumberWithSpaces(stats.paidInvoicesTotal)}`,
    },
  ];
  return data;
};

const quoteTypeData = (stats: IDepotStatistics) => {
  const data: FunnelChartData = [
    {
      name: 'Pending',
      value: stats.pendingQuotesCount,
      valueFormatted: stats.pendingQuotesCount,
    },
    {
      name: 'Complete',
      value: stats.completeQuotesCount,
      valueFormatted: stats.completeQuotesCount,
    },
    {
      name: 'Rejected',
      value: stats.rejectedQuotesCount,
      valueFormatted: stats.rejectedQuotesCount,
    },
  ];
  return data;
};

const orderTypeData = (stats: IDepotStatistics) => {
  const data: FunnelChartData = [
    {
      name: 'Unpaid',
      value: stats.unpaidInvoicesCount,
      valueFormatted: stats.unpaidInvoicesCount,
    },
    {
      name: 'Paid',
      value: stats.paidInvoicesCount,
      valueFormatted: stats.paidInvoicesCount,
    },
  ];
  return data;
};

// todo integrate storeViewsData
const storeViewsData = () => {
  const data: LineChartData = [
    {
      name: '1 Jun',
      nameFormatted: '1 June 2023',
      value: 4000,
      valueFormatted: 4000,
    },
    {
      name: '10 Jun',
      nameFormatted: '10 June 2023',
      value: 3000,
      valueFormatted: 3000,
    },
    {
      name: '20 Jun',
      nameFormatted: '20 June 2023',
      value: 2000,
      valueFormatted: 2000,
    },
    {
      name: '30 Jun',
      nameFormatted: '30 June 2023',
      value: 2000,
      valueFormatted: 2000,
    },
    {
      name: '10 Jul',
      nameFormatted: '10 July 2023',
      value: 2780,
      valueFormatted: 2780,
    },
    {
      name: '20 Jul',
      nameFormatted: '20 July 2023',
      value: 1890,
      valueFormatted: 1890,
    },
    {
      name: '30 Jul',
      nameFormatted: '30 July 2023',
      value: 2390,
      valueFormatted: 2390,
    },
    {
      name: '10 Aug',
      nameFormatted: '10 August 2023',
      value: 3490,
      valueFormatted: 3490,
    },
  ];
  return data;
};

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Analytics);
