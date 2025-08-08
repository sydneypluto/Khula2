import React from 'react';
import {Box, Typography} from '@material-ui/core';

export default function FarmRisksWidget() {
  /* dummy data */
  const critical = 12;
  const high = 21;
  const medium = 82;
  const low = 200;

  const rows = [
    {label: 'Critical', colour: '#e53935', value: critical},
    {label: 'High risk', colour: '#ff8f00', value: high},
    {label: 'Medium risk', colour: '#ffb300', value: medium},
    {label: 'Low risk', colour: '#43a047', value: low},
  ];

  return (
    <Box display="flex" flexDirection="column">
      <Typography className="widget-heading">FARMS RISK STATUS</Typography>

      {rows.map(({label, colour, value}) => (
        <Box key={label} display="flex" alignItems="baseline" mb={1}>
          <Box
            width={10}
            height={10}
            mr={1}
            borderRadius="50%"
            style={{background: colour}}
          />

          {/* number with right-margin */}
          <Box mr={1}>
            <Typography className="widget-value">{value}</Typography>
          </Box>

          <Typography variant="subtitle2" color="textSecondary">
            {label}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
