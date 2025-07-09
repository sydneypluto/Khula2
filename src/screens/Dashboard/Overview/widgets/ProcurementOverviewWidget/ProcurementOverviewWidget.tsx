import React from 'react';
import {Box, Typography} from '@material-ui/core';

export default function ProcurementOverviewWidget() {
  /* dummy data – replace when wired to API */
  const activeSuppliers = 546;
  const totalOrderValue = 894_239;

  return (
    <Box display="flex" flexDirection="column" height="100%">
      <Typography className="widget-heading">PROCUREMENT OVERVIEW</Typography>

      {/* -------- active suppliers -------- */}
      <Box display="flex" alignItems="baseline" mb={1}>
        <Box mr={2}>
          <Typography className="widget-value">
            {activeSuppliers.toLocaleString()}
          </Typography>
        </Box>
        <Typography variant="subtitle2" color="textSecondary">
          Number of active suppliers
        </Typography>
      </Box>

      {/* -------- total order value -------- */}
      <Box display="flex" alignItems="baseline">
        <Box mr={2}>
          <Typography className="widget-value">
            R&nbsp;{totalOrderValue.toLocaleString()}
          </Typography>
        </Box>
        <Typography variant="subtitle2" color="textSecondary">
          Total value of orders
        </Typography>
      </Box>
    </Box>
  );
}
