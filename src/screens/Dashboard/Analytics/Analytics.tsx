import React, {ReactNode, useEffect, useState} from 'react';
import {
  IDepotStatistics,
  IRouteScreenProps,
  ISupplierAnalytics,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {
  Box,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  InputLabel,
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
import {
  apiGetDepotStatistics,
  apiGetInputProductNames,
  apiGetSupplierAnalytics,
} from 'constants/Api';
import {connect} from 'react-redux';
import {
  AnalyticsFunnelChart,
  toSalesCountFunnelData,
  toSalesValueFunnelData,
} from 'screens/Dashboard/Analytics/AnalyticsFunnelChart';
import {
  AnalyticsPieChart,
  toOrderTypeData,
  toQuoteTypeData,
} from 'screens/Dashboard/Analytics/AnalyticsPieChart';
// import {
//   AnalyticsLineChart,
//   toProductViewsData,
//   toStoreViewsData,
// } from 'screens/Dashboard/Analytics/AnalyticsLineChart';
import {
  AnalyticsEngagementList,
  toTopProductsData,
} from 'screens/Dashboard/Analytics/AnalyticsEngagementList';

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
  const [analytics, setAnalytics] = useState<ISupplierAnalytics>();

  useEffect(() => {
    if (!startDate || !endDate) return;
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
    if (!startDate || !endDate) return;
    apiGetSupplierAnalytics(
      startDate.toDate(),
      endDate.toDate(),
      parseInt(props.user.brand!.id),
    )
      .then(async (analytics) => {
        const mostPopularProductIds = analytics.mostPopular.map(
          (item) => item.productId,
        );
        const mostPopularProducts = await apiGetInputProductNames(
          mostPopularProductIds,
        );
        analytics.mostPopular.forEach(
          (item) =>
            (item.product = mostPopularProducts.find(
              (p) => p.id == item.productId,
            )),
        );
        return analytics;
      })
      .then(setAnalytics)
      .catch((err) => {
        console.error('Failed to fetch supplier analytics', err);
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

  return (
    <div className="analytics-container page-container roboto">
      <div className="header-container">
        <Typography variant="h4" className="page-title">
          Analytics
        </Typography>
        <Typography variant="body1" className="page-subtitle">
          Product and sales analytics for your depot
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
      {!stats || !analytics ? (
        <Box pt={2} display="flex" justifyContent="center">
          <CircularProgress color="primary" size={24} thickness={6} />
        </Box>
      ) : (
        <Box className="body-container">
          <Paper variant="outlined">
            <Grid container spacing={2}>
              <Grid item xs={12} lg={6}>
                <AnalyticsCard title="Sales Conversion Funnel (#)">
                  <AnalyticsFunnelChart data={toSalesCountFunnelData(stats)} />
                </AnalyticsCard>
              </Grid>
              <Grid item xs={12} lg={6}>
                <AnalyticsCard title="Sales Conversion Funnel (R)">
                  <AnalyticsFunnelChart data={toSalesValueFunnelData(stats)} />
                </AnalyticsCard>
              </Grid>
              <Grid item xs={12} lg={4}>
                <AnalyticsCard title="Quotes">
                  <AnalyticsPieChart data={toQuoteTypeData(stats)} />
                </AnalyticsCard>
              </Grid>
              <Grid item xs={12} lg={4}>
                <AnalyticsCard title="Orders">
                  <AnalyticsPieChart data={toOrderTypeData(stats)} />
                </AnalyticsCard>
              </Grid>
              <Grid item xs={12} lg={4}>
                <AnalyticsCard title="Top Products">
                  <AnalyticsEngagementList
                    data={toTopProductsData(analytics)}
                  />
                </AnalyticsCard>
              </Grid>
              <Grid item xs={12} lg={6}>
                {/*  <AnalyticsCard*/}
                {/*    title="Store Views"*/}
                {/*    subTitle="The number of times the supplier store has been engaged with"*/}
                {/*  >*/}
                {/*    <AnalyticsLineChart data={toStoreViewsData(analytics)} />*/}
                {/*  </AnalyticsCard>*/}
                {/* </Grid>*/}
                {/* <Grid item xs={12} lg={6}>*/}
                {/*  <AnalyticsCard*/}
                {/*    title="Product Views"*/}
                {/*    subTitle="The number of times a product has been engaged with"*/}
                {/*  >*/}
                {/*    <AnalyticsLineChart data={toProductViewsData(analytics)} />*/}
                {/*  </AnalyticsCard>*/}
              </Grid>
            </Grid>
          </Paper>
        </Box>
      )}
    </div>
  );
}

function AnalyticsCard(props: {
  title: string;
  subTitle?: string;
  children?: ReactNode;
}) {
  return (
    <Box className="analytics-card">
      <Typography variant="subtitle1">{props.title}</Typography>
      {props.subTitle && (
        <Typography variant="body2" color="textSecondary" gutterBottom>
          {props.subTitle}
        </Typography>
      )}
      <Box className="chart-container" mt={1}>
        {props.children}
      </Box>
    </Box>
  );
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Analytics);
