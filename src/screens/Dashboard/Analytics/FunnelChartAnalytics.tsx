import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {Paper, Typography} from '@material-ui/core';

export type FunnelChartData = {
  name: string;
  value: any;
  valueFormatted: any;
}[];
export function FunnelChartAnalytics(props: {data: FunnelChartData}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={props.data} barCategoryGap={4}>
        <XAxis
          dataKey="name"
          scale="point"
          padding={{left: 80, right: 80}}
          tickLine={false}
        />
        <YAxis
          width={40}
          axisLine={false}
          tickLine={false}
          padding={{top: 40}}
          hide={true}
        />
        {/* @ts-ignore*/}
        <Tooltip content={CustomTooltip} />
        <CartesianGrid vertical={false} />
        <Bar dataKey="value">
          <LabelList dataKey="valueFormatted" position="top" />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function CustomTooltip(props: {active: boolean; payload: any; label: string}) {
  if (!props.active) return null;
  return (
    <Paper variant="outlined" className="recharts-custom-tooltip">
      <Typography className="title">{props.label}</Typography>
      <Typography className="value">
        {props.payload[0].payload.valueFormatted}
      </Typography>
    </Paper>
  );
}
