import {Box, ListItem} from '@material-ui/core';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import React from 'react';
import {ISupplierUserProfileStats} from 'constants/interfaces';
import {Link} from 'react-router-dom';

export function OrderStatsCard(statistics: ISupplierUserProfileStats) {
  return (
    <Card className="order-stats-card">
      <CardContent>
        <Box className="summary-stats-container">
          <Stat
            title={'Today'}
            value={10}
            prevPeriodTitle={'Yesterday'}
            prevPeriodValue={20}
          />
          <Stat
            title={'This Week'}
            value={10}
            prevPeriodTitle={'Last Week'}
            prevPeriodValue={20}
          />
          <Stat
            title={'This Month'}
            value={10}
            prevPeriodTitle={'Last Month'}
            prevPeriodValue={20}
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
}) {
  const {title, value, prevPeriodTitle, prevPeriodValue} = props;
  return (
    <Link to={'/orders'} className="stat-container-link">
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
          <ArrowDownwardIcon className="icon" fontSize="small" />
        </Box>
      </ListItem>
    </Link>
  );
}
