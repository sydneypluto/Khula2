import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {Box, Paper, Typography} from '@material-ui/core';
// import {ISupplierAnalytics} from 'constants/interfaces';
// import moment from 'moment';

export type LineChartData = {
  name: string;
  nameFormatted: string;
  value: any;
  valueFormatted: any;
}[];

export function AnalyticsLineChart(props: {data: LineChartData}) {
  const noData = props.data.length === 0;
  if (noData)
    return (
      <Box>
        <Typography variant={'body2'} color={'textSecondary'}>
          No data available
        </Typography>
      </Box>
    );
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={props.data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="name" />
        <YAxis
          width={40}
          axisLine={false}
          tickLine={false}
          padding={{top: 40}}
        />
        {/* @ts-ignore*/}
        <Tooltip content={CustomTooltip} />
        <Line type="linear" dataKey="value" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function CustomTooltip(props: {active: boolean; payload: any; label: string}) {
  if (!props.active) return null;
  return (
    <Paper variant="outlined" className="recharts-custom-tooltip">
      <Typography className="title">
        {props.payload[0].payload.nameFormatted}
      </Typography>
      <Typography className="value">
        {props.payload[0].payload.valueFormatted}
      </Typography>
    </Paper>
  );
}

// export const toStoreViewsData = (
//   analytics: ISupplierAnalytics,
// ): LineChartData =>
//   analytics.userViewData.map((day) => ({
//     name: moment(day.date).format('DD MMM'),
//     nameFormatted: moment(day.date).format('DD MMMM YYYY'),
//     value: day.numberOfViews,
//     valueFormatted: day.numberOfViews,
//   }));

// export const toProductViewsData = (
//   analytics: ISupplierAnalytics,
// ): LineChartData =>
//   analytics.productViews.map((day) => ({
//     name: moment(day.date).format('DD MMM'),
//     nameFormatted: moment(day.date).format('DD MMMM YYYY'),
//     value: day.storeViews,
//     valueFormatted: day.storeViews,
//   }));
