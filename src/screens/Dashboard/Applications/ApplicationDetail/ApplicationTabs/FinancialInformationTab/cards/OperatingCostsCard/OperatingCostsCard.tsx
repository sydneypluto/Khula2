/* components/cards/OperatingCostsCard/OperatingCostsCard.tsx
 * ─────────────────────────────────────────────────────────────
 * Operating Costs card
 *  • Donut breakdown (by expense category)
 *  • Editable grid for expenses (revenue rows are view-only)
 *  • Expects props wired from FinancialInformationTab:
 *      - application
 *      - allExpenses (master list of expense types)
 *      - opCost: { total: number; categories: { name: string; value: number }[] }
 *      - revenueRows: Omit<GridRow,'id'>[] (from useFinancialData)
 * ───────────────────────────────────────────────────────────── */

import React from 'react';
import {Box, Paper, Typography} from '@material-ui/core';

import {
  IFdApplicationType,
  IFdOperatingCost,
  IFdProductionCost,
  IGenericType,
} from 'constants/interfaces';
import OperatingCostsGrid, {GridRow} from './OperatingCostsGrid';
import {fmtCurrency} from '../../utils/format';

type OpCost = {
  total: number;
  categories: {name: string; value: number}[];
};

type Props = {
  application?: IFdApplicationType;
  allExpenses: IGenericType[];
  opCost: OpCost;
  revenueRows: Omit<GridRow, 'id'>[];
};

/* ——— small helpers ——— */
const sum = (xs: number[]) => xs.reduce((s, v) => s + v, 0);

export default function OperatingCostsCard({
  application,
  allExpenses,
  opCost,
  revenueRows,
}: Props) {
  const appId = Number(application?.id || 0);
  const operatingCosts = (application?.operatingCosts ??
    []) as IFdOperatingCost[];
  const productionCosts = (application?.productionCosts ??
    []) as IFdProductionCost[];

  const categories = Array.isArray(opCost?.categories) ? opCost.categories : [];
  const total = opCost?.total ?? sum(categories.map((c) => c.value || 0));

  return (
    <Paper
      elevation={0}
      className="operating-costs-card"
      style={{
        border: '1px solid #e7e5e4',
        borderRadius: 8,
        padding: 16,
        background: '#fff',
      }}
    >
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="baseline"
        mb={1}
      >
        <Typography
          style={{
            color: '#79716b',
            fontSize: 12,
            fontWeight: 500,
            textTransform: 'uppercase',
          }}
        >
          Operating Costs
        </Typography>
        <Typography style={{color: '#013333', fontWeight: 700}}>
          {fmtCurrency(total)}
        </Typography>
      </Box>

      {/* charts removed for now */}

      {/* Grid */}
      <OperatingCostsGrid
        applicationId={appId}
        operatingCosts={operatingCosts}
        productionCosts={productionCosts}
        revenueRows={revenueRows}
        allExpenses={allExpenses}
      />
    </Paper>
  );
}
