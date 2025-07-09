/* Orders – dashboard widget
   ✱ Spec   : 01 Jul 2025
   ✱ Styles : OrderCountWidget.scss
*/
import React from 'react';
import {Link} from 'react-router-dom';
import './OrderCountWidget.scss';

export interface OrderCountCardProps {
  totalOrders?: number;
  numPaid?: number;
  numUnpaid?: number;
  numInProgress?: number;
}

export default function OrderCountCard({
  totalOrders = 0,
  numPaid = 0,
  numUnpaid = 0,
  numInProgress = 0,
}: OrderCountCardProps) {
  const fmt = (n: number) => n.toLocaleString();

  return (
    <div className="order-count-card">
      {/* left half */}
      <div className="order-left">
        <span className="widget-heading">Inputs Orders</span>

        <span className="orders-value">{fmt(totalOrders)}</span>

        <span className="orders-subheading">Total orders</span>
      </div>

      {/* right half */}
      <ul className="legend">
        <LegendItem
          colour="paid"
          label={`Paid (${fmt(numPaid)})`}
          link="/orders?paid=1"
        />
        <LegendItem
          colour="unpaid"
          label={`Unpaid (${fmt(numUnpaid)})`}
          link="/orders?paid=0"
        />
        <LegendItem
          colour="progress"
          label={`In progress (${fmt(numInProgress)})`}
          link="/orders?status=IN_PROGRESS"
        />
      </ul>
    </div>
  );
}

function LegendItem({
  colour,
  label,
  link,
}: {
  colour: 'paid' | 'unpaid' | 'progress';
  label: string;
  link: string;
}) {
  return (
    <li className={colour}>
      <Link to={link}>
        <span className="square" />
        {label}
      </Link>
    </li>
  );
}
