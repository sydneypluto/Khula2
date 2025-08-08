import React from 'react';
import {Box, Typography, Chip} from '@material-ui/core';

type Row = {
  farm: string;
  amount: number;
  status: 'New' | 'Low Risk' | 'Mid Risk' | 'High Risk';
};
const rows: Row[] = [
  {farm: 'Bogha Farming', amount: 2400000, status: 'New'},
  {farm: 'Green Valley Farm', amount: 1500000, status: 'Mid Risk'},
  {farm: 'Sunny Fields', amount: 3200000, status: 'High Risk'},
  {farm: 'Riverbend Farm', amount: 1800000, status: 'Low Risk'},
];

export default function FundingRequestsWidget() {
  return (
    <Box display="flex" flexDirection="column" height="100%">
      <Typography className="widget-heading">FUNDING REQUESTS</Typography>

      {rows.map((row) => (
        <Box
          key={row.farm}
          display="flex"
          justifyContent="space-between"
          mb={1}
        >
          <Typography variant="body2">{row.farm}</Typography>
          <Typography variant="body2">
            R&nbsp;{row.amount.toLocaleString()}
          </Typography>
          <Chip size="small" label={row.status} />
        </Box>
      ))}
    </Box>
  );
}
