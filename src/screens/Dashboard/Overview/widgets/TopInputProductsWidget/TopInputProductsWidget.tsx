import React from 'react';
import {Box, Typography, LinearProgress} from '@material-ui/core';
import {Skeleton} from '@material-ui/lab';
import {useSelector} from 'react-redux';

import {RootState} from 'appredux/reducers';
import useSupplierAnalytics from '../useSupplierAnalytics';

import './TopInputProductsWidget.scss';

export default function TopInputProductsWidget(): React.ReactElement {
  /* ----- date-range & brand from global state ----- */
  const {start, end} = useSelector((s: RootState) => s.rdwDateFilter);
  const brandId = Number(useSelector((s: RootState) => s.user?.brand?.id ?? 0));

  const {loading, analytics} = useSupplierAnalytics(brandId, start, end);

  /* ----- show skeleton while waiting ----- */
  if (loading || !analytics) {
    return <Skeleton variant="rect" height={160} style={{borderRadius: 8}} />;
  }

  /* ----- merge product meta & pick top-4 ----- */
  const rows = analytics.mostPopular
    .map((r) => ({
      ...r,
      ...(r.product ?? {}), // bring name/description over
      units: r.units ?? (r as any).numberOfViews ?? 0, // legacy support
    }))
    .filter((r) => r.units > 0)
    .sort((a, b) => b.units - a.units)
    .slice(0, 4);

  /* ----- nothing to show ----- */
  if (rows.length === 0) {
    return (
      <Box className="top-inputs-widget">
        <Typography className="widget-heading">
          TOP PERFORMING INPUTS
        </Typography>
        <Typography variant="body2" color="textSecondary">
          No data for this period
        </Typography>
      </Box>
    );
  }

  const maxUnits = Math.max(...rows.map((r) => r.units));

  /* ----- render widget ----- */
  return (
    <Box className="top-inputs-widget">
      <Typography className="widget-heading">TOP PERFORMING INPUTS</Typography>

      {rows.map((row) => (
        <Box key={`${row.productId}`} className="input-row">
          <Box className="row-head">
            {/* inherit --> uses CSS font-size (12 px) */}
            <Typography variant="inherit">
              {row.name ?? row.description ?? 'Unnamed'}
            </Typography>
            <Typography variant="inherit">
              {row.units.toLocaleString()} units
            </Typography>
          </Box>

          <LinearProgress
            variant="determinate"
            value={(row.units / maxUnits) * 100}
          />
        </Box>
      ))}
    </Box>
  );
}
