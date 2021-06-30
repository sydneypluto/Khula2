import React, {useEffect, useState} from 'react';
import {IRouteScreenProps} from 'constants/interfaces';
import {
  Box,
  Grid,
  makeStyles,
  MenuItem,
  Paper,
  Select,
} from '@material-ui/core';
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker,
} from '@material-ui/pickers';
import MomentUtils from '@date-io/moment';
import moment, {Moment} from 'moment';

enum DateRange {
  NONE,
  CUSTOM,
  TODAY,
  THIS_WEEK,
  THIS_MONTH,
  LAST_7_DAYS,
  LAST_30_DAYS,
}

export default function Analytics(props: IRouteScreenProps) {
  const useStyles = makeStyles((theme) => ({
    formControl: {
      margin: theme.spacing(1),
      minWidth: 120,
    },
    selectEmpty: {
      marginTop: theme.spacing(2),
    },
    paper: {
      padding: theme.spacing(2),
      textAlign: 'center',
      color: theme.palette.text.secondary,
    },
  }));
  const classes = useStyles();

  const [dateRangeId, setDateRangeId] = useState<DateRange>(
    DateRange.THIS_WEEK,
  );
  const [startDate, setStartDate] = useState<Moment | null>();
  const [endDate, setEndDate] = useState<Moment | null>();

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
      <div className="analytics-title">Analytics</div>
      <MuiPickersUtilsProvider utils={MomentUtils}>
        <Box>
          <Select
            value={dateRangeId}
            onChange={(event: any) => setDateRangeId(event.target.value)}
          >
            <MenuItem value={DateRange.NONE}>Select Date Range</MenuItem>
            <MenuItem value={DateRange.CUSTOM}>Custom Date Range</MenuItem>
            <MenuItem value={DateRange.TODAY}>Today</MenuItem>
            <MenuItem value={DateRange.THIS_WEEK}>This Week</MenuItem>
            <MenuItem value={DateRange.THIS_MONTH}>This Month</MenuItem>
            <MenuItem value={DateRange.LAST_7_DAYS}>Last 7 Days</MenuItem>
            <MenuItem value={DateRange.LAST_30_DAYS}>Last 30 Days</MenuItem>
          </Select>
          <KeyboardDatePicker
            disableToolbar
            variant="inline"
            format="DD/MM/yyyy"
            margin="normal"
            value={startDate}
            onChange={handleSetStartDate}
          />
          <KeyboardDatePicker
            disableToolbar
            variant="inline"
            format="DD/MM/yyyy"
            margin="normal"
            value={endDate}
            onChange={handleSetEndDate}
          />
        </Box>
      </MuiPickersUtilsProvider>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper className={classes.paper}>xs=12</Paper>
        </Grid>
        <Grid item xs={6}>
          <Paper className={classes.paper}>xs=6</Paper>
        </Grid>
        <Grid item xs={6}>
          <Paper className={classes.paper}>xs=6</Paper>
        </Grid>
        <Grid item xs={3}>
          <Paper className={classes.paper}>xs=3</Paper>
        </Grid>
        <Grid item xs={3}>
          <Paper className={classes.paper}>xs=3</Paper>
        </Grid>
        <Grid item xs={3}>
          <Paper className={classes.paper}>xs=3</Paper>
        </Grid>
        <Grid item xs={3}>
          <Paper className={classes.paper}>xs=3</Paper>
        </Grid>
      </Grid>
    </div>
  );
}
