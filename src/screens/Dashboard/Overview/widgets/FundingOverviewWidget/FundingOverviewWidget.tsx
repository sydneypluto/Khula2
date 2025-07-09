import React from 'react';
import {Box, Typography} from '@material-ui/core';
import {orange, purple, yellow} from '@material-ui/core/colors';

export default function FundingOverviewWidget() {
  /* ───── dummy data ───── */
  const totalApps = 240;
  const disbursedFunds = 450_090;
  const approvedCount = 200;
  const pendingCount = 36;
  const newCount = 4;
  const approvedValue = 124_593;
  const pendingValue = 124_593;
  const newValue = 13_593;

  return (
    <Box display="flex" flexDirection="column" height="100%">
      {/* heading */}
      <Typography className="widget-heading">
        MY FUNDING APPLICATIONS
      </Typography>

      {/* KPI pair */}
      <Box display="flex" alignItems="baseline" mb={3}>
        <Box mr={6}>
          <Typography className="widget-value">
            {totalApps.toLocaleString()}
          </Typography>
          <Typography variant="subtitle2" color="textSecondary">
            Total applications
          </Typography>
        </Box>

        <Box>
          <Typography className="widget-value">
            R&nbsp;{disbursedFunds.toLocaleString()}
          </Typography>
          <Typography variant="subtitle2" color="textSecondary">
            Disbursed funds
          </Typography>
        </Box>
      </Box>

      {/* STATUS BREAKDOWN */}
      {[
        {
          clr: orange[500],
          label: 'Approved',
          cnt: approvedCount,
          val: approvedValue,
        },
        {
          clr: purple[500],
          label: 'Pending',
          cnt: pendingCount,
          val: pendingValue,
        },
        {clr: yellow[800], label: 'New', cnt: newCount, val: newValue},
      ].map(({clr, label, cnt, val}) => (
        <Box key={label} mb={1.5}>
          <Box display="flex" alignItems="center" mb={0.5}>
            <Box
              width={10}
              height={10}
              mr={1}
              borderRadius="50%"
              style={{background: clr}}
            />
            <Typography variant="body2" style={{fontWeight: 500}}>
              {label} ({cnt})
            </Typography>
          </Box>
          <Typography variant="subtitle2" style={{marginLeft: 18}}>
            R&nbsp;{val.toLocaleString()}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
