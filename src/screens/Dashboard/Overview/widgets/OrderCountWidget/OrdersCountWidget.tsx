import React from 'react';
import {useSelector} from 'react-redux';
import {RootState} from 'appredux/reducers';

import useDepotStats from '../useDepotStats';
import OrderCountCard from './OrderCountCard';
import {Skeleton} from '@material-ui/lab';

import './OrderCountWidget.scss';

export default function OrdersCountWidget() {
  /* current dashboard date-range (from header) */
  const {start, end} = useSelector((s: RootState) => s.rdwDateFilter);

  /* stats for that window */
  const {loading, stats} = useDepotStats(start, end);

  if (loading || !stats) {
    return <Skeleton variant="rect" height={160} style={{borderRadius: 8}} />;
  }

  return (
    <OrderCountCard
      totalOrders={stats.invoicesCount ?? 0}
      numPaid={stats.paidInvoicesCount ?? 0}
      numUnpaid={stats.unpaidInvoicesCount ?? 0}
      numInProgress={stats.inProgressInvoicesCount ?? 0}
    />
  );
}
