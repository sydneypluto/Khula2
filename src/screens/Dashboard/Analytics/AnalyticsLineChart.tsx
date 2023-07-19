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

export type LineChartData = {
  name: string;
  nameFormatted: string;
  value: any;
  valueFormatted: any;
}[];

export function AnalyticsLineChart(props: {data: LineChartData}) {
  const noData = false;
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

// todo integrate storeViewsData
export const toStoreViewsData = (): LineChartData => [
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
