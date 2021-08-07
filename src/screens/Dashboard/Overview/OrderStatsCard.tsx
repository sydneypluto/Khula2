import {Box, ListItem} from '@material-ui/core';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import React from 'react';
import {Link} from 'react-router-dom';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';

export function OrderStatsCard(props: {
  link: string;
  today: number;
  yesterday: number;
  thisWeek: number;
  lastWeek: number;
  thisMonth: number;
  lastMonth: number;
}) {
  const {
    link,
    lastMonth,
    lastWeek,
    thisMonth,
    thisWeek,
    today,
    yesterday,
  } = props;
  return (
    <Card className="order-stats-card">
      <CardContent>
        <Box className="summary-stats-container">
          <Stat
            title={'Today'}
            value={today}
            prevPeriodTitle={'Yesterday'}
            prevPeriodValue={yesterday}
            link={link}
          />
          <Stat
            title={'This Week'}
            value={thisWeek}
            prevPeriodTitle={'Last Week'}
            prevPeriodValue={lastWeek}
            link={link}
          />
          <Stat
            title={'This Month'}
            value={thisMonth}
            prevPeriodTitle={'Last Month'}
            prevPeriodValue={lastMonth}
            link={link}
          />
        </Box>
      </CardContent>
    </Card>
  );
}

function Stat(props: {
  title: string;
  value: number;
  prevPeriodTitle: string;
  prevPeriodValue: number;
  link: string;
}) {
  const {title, value, prevPeriodTitle, prevPeriodValue, link} = props;
  const isSame = value === prevPeriodValue;
  const isIncrease = value >= prevPeriodValue;
  return (
    <Link to={link} className="stat-container-link">
      <ListItem button className="stat-container">
        <Box className="title-row row">
          <Typography variant="caption">{title}</Typography>
        </Box>
        <Box className="stat-line row" width={'100%'}>
          <Typography variant="h3">{value}</Typography>
        </Box>
        <Box className="prev-stat-line row">
          <Typography variant="caption">
            vs {prevPeriodValue} {prevPeriodTitle}
          </Typography>
          <Box mr={1} />
          {isSame ? null : isIncrease ? (
            <ArrowUpwardIcon className="icon" fontSize="small" />
          ) : (
            <ArrowDownwardIcon className="icon" fontSize="small" />
          )}
        </Box>
      </ListItem>
    </Link>
  );
}
