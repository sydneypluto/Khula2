/* components/cards/MiniPLCard.tsx
 * ─────────────────────────────────────────────────────────────
 *  • Each year displayed in its own column
 *  • “Edit” button opens the side-panel with a history editor
 *  • Supports BOTH API shapes:
 *        └─ application.financialHistory.financialPerformances  (legacy)
 *        └─ application.financialPerformance                    (new)
 *    and forwards the **notes** field to the editor when present.
 * ───────────────────────────────────────────────────────────── */

import React from 'react';
import {Box, IconButton, Paper, Tooltip, Typography} from '@material-ui/core';
import EditIcon from '@material-ui/icons/Edit';

import {reduxToggleSidePanel} from 'appredux/actions';
import {ESidePanelView} from 'constants/index';
import {
  IFdApplicationType,
  IFdFinancialPerformance,
} from 'constants/interfaces';
import {fmtCurrency} from '../utils/format';

/* —— rows shown in the mini P-&-L —— */
const lines = [
  {label: 'Revenue', key: 'revenue'},
  {label: 'Gross profit', key: 'grossProfit'},
  {label: 'Production costs', key: 'costOfSales'},
  {label: 'Operating costs', key: 'operatingCosts'},
  {label: 'Net profit', key: 'netProfit'},
] as const;
type MetricKey = (typeof lines)[number]['key'];

/* —— props —— */
export interface MiniPLCardProps {
  /** e.g. [2025, 2024, 2023, 2022] */
  years: number[];
  /**
   * Map of year → mini P&L slice. Each slice must have keys that match MetricKey.
   * Example:
   *   {
   *     2025: { revenue: 100, costOfSales: 40, operatingCosts: 30, grossProfit: 60, netProfit: 30 }
   *   }
   */
  data: Record<number, Record<MetricKey, number | string>>;
  /** Used to gather history + ids for the editor */
  application?: IFdApplicationType;
}

export default function MiniPLCard({
  years,
  data,
  application,
}: MiniPLCardProps) {
  /* grid: 160-px label column + one flex column per year */
  const template = `160px repeat(${years.length}, 1fr)`;

  /* — open side-panel — */
  const openEditor = () => {
    /* ① History from the back-end (handles both schemas) */
    const backendHistory: IFdFinancialPerformance[] =
      // @ts-ignore legacy shape
      (application as any)?.financialHistory?.financialPerformances ??
      // @ts-ignore new shape
      (application as any)?.financialPerformance ??
      [];

    /* ② Ensure a row exists for each requested year; seed with current visible values */
    const fillers: IFdFinancialPerformance[] = years.map((yr) => {
      const fromBackend = backendHistory.find((h) => h.year === yr);
      if (fromBackend) return fromBackend;

      // Pull whatever is currently displayed to seed the editor.
      const slice = data?.[yr] || ({} as Record<MetricKey, number | string>);

      return {
        year: yr,
        revenue: Number(slice?.revenue ?? 0),
        expenses: Number(slice?.costOfSales ?? 0),
        profit: Number(slice?.netProfit ?? 0),
        // notes may not exist on `data` — fallback safely:
        notes: String((slice as any)?.notes ?? ''),
      } as IFdFinancialPerformance;
    });

    /* ③ Merge & dedupe (backend rows win) */
    const mergedHistory: IFdFinancialPerformance[] = [
      ...backendHistory.filter((h) => !fillers.some((f) => f.year === h.year)),
      ...fillers,
    ];

    /* ④ Launch editor */
    reduxToggleSidePanel(
      true,
      {
        panelType: ESidePanelView.EDIT_FD_FINANCIAL_HISTORY,
        data: {
          applicationId: +(application?.id ?? -1),
          // IFdApplicationType doesn't expose companyId directly; use nested company?.id
          companyId: +(application?.company?.id ?? -1),
          history: mergedHistory,
        },
      },
      false,
    );
  };

  /* ——————————— render ——————————— */
  return (
    <Paper className="financial-history-card" elevation={0}>
      {/* heading */}
      <Box display="flex" justifyContent="space-between" mb={1}>
        <Typography className="history-heading">Financial History</Typography>

        <Tooltip title="Edit Financial History">
          <IconButton size="small" onClick={openEditor}>
            <EditIcon fontSize="inherit" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* year headers */}
      <Box
        display="grid"
        gridTemplateColumns={template}
        fontWeight={500}
        fontSize={12}
        color="#79716b"
        mb={1}
      >
        <Box /> {/* empty TL corner */}
        {years.map((y) => (
          <Box key={y} textAlign="right">
            {y}
          </Box>
        ))}
      </Box>

      {/* metric rows */}
      {lines.map(({label, key}) => (
        <Box
          key={key}
          display="grid"
          gridTemplateColumns={template}
          alignItems="center"
          mb={0.5}
        >
          {/* label */}
          <Box fontSize={12} color="#57534e">
            {label}
          </Box>

          {/* value per year */}
          {years.map((y) => {
            const raw = data?.[y]?.[key] ?? 0;
            const val = typeof raw === 'number' ? raw : Number(raw) || 0;
            const col = val < 0 ? '#E53935' : '#013333';
            return (
              <Box
                key={`${y}-${key}`}
                textAlign="right"
                fontSize={14}
                fontWeight={600}
                color={col}
              >
                {fmtCurrency(val)}
              </Box>
            );
          })}
        </Box>
      ))}
    </Paper>
  );
}
