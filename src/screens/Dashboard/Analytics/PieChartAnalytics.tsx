import React from 'react';
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {Box, Paper, Typography} from '@material-ui/core';

const COLORS = ['#3381f5', '#91c7ff', '#45a0ff', '#2f8fff'];

export type PieChartAnalytics = {
  name: string;
  value: any;
  valueFormatted: any;
}[];
export function PieChartGraph(props: {data: PieChartAnalytics}) {
  const sumOfDataValues = props.data
    .map((item) => item.value)
    .reduce((previousValue, currentValue) => previousValue + currentValue, 0);
  const noData = sumOfDataValues == 0;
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
      <PieChart>
        <Pie
          data={props.data}
          nameKey="name"
          dataKey="value"
          isAnimationActive={true}
          outerRadius={'80%'}
          label={true}
          labelLine={false}
          legendType={'circle'}
        >
          {props.data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Legend align="left" layout="vertical" verticalAlign="middle" />
        {/* @ts-ignore*/}
        <Tooltip content={CustomTooltip} />
      </PieChart>
    </ResponsiveContainer>
  );
}

function CustomTooltip(props: {active: boolean; payload: any; label: string}) {
  if (!props.active) return null;
  return (
    <Paper variant="outlined" className="recharts-custom-tooltip">
      <Typography className="title">{props.payload[0].payload.name}</Typography>
      <Typography className="value">
        {props.payload[0].payload.valueFormatted}
      </Typography>
    </Paper>
  );
}
