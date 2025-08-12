/* components/cards/FundingAskCard.tsx
 * ─────────────────────────────────────────────────────────────
 * Read-only summary card for the application's Funding Ask.
 * • Tolerates multiple backend shapes:
 *     – application.fundingAsk.fundingRequestCosts[]
 *     – application.fundingAsk.items[] / .costs[]
 *     – application.capitalRequirements[] / .fundingItems[]
 *     – application.financingRequest.items[]
 * • Shows line items, a grand total, and (if available) basic terms.
 * ───────────────────────────────────────────────────────────── */

import React, {useMemo} from 'react';
import {
  Box,
  Paper,
  Typography,
  Divider,
  Chip,
  IconButton,
  Tooltip,
} from '@material-ui/core';
import EditIcon from '@material-ui/icons/Edit';
import {reduxToggleSidePanel} from 'appredux/actions';
import {ESidePanelView} from 'constants/index';

import {IFdApplicationType} from 'constants/interfaces';
import {fmtCurrency} from '../utils/format';

type Props = {
  application?: IFdApplicationType;
};

type AskItem = {
  id: number;
  name: string;
  cost: number;
  category?: string;
  notes?: string;
};

type AskTerms = {
  currency?: string;
  interestRate?: number; // percent, e.g. 12 = 12%
  termMonths?: number; // total months
  repayment?: string; // e.g. "Monthly", "Quarterly", "At harvest"
  graceMonths?: number;
};

const coerceNumber = (v: any, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const cleanText = (v: any, fallback = ''): string => {
  if (v == null) return fallback;
  const s = String(v).trim();
  return s.length ? s : fallback;
};

/**
 * Normalize funding ask line items from various backend shapes to a uniform list.
 * @param {IFdApplicationType | undefined} app - Application object that may contain funding ask data
 * @return {AskItem[]} Normalized funding ask items with id, name and cost
 */
const normalizeItems = (app?: IFdApplicationType): AskItem[] => {
  const a: any = app as any;

  // Most likely shapes first
  const buckets: any[][] = [
    a?.fundingAsk?.fundingRequestCosts,
    a?.fundingAsk?.items,
    a?.fundingAsk?.costs,
    a?.capitalRequirements,
    a?.fundingItems,
    a?.financingRequest?.items,
  ].filter(Boolean);

  const raw: any[] = (buckets[0] as any[]) || [];

  if (!Array.isArray(raw)) return [];

  return raw.map(
    (it: any, i: number): AskItem => ({
      id: coerceNumber(it.id ?? i, i),
      name: cleanText(
        it.label ??
          it.name ??
          it.item ??
          it.title ??
          it.category ??
          'Funding item',
      ),
      cost: coerceNumber(it.cost ?? it.amount ?? it.value ?? it.total ?? 0, 0),
      category: cleanText(
        it.category ?? it.type ?? it.bucket ?? it.group ?? '',
      ),
      notes: cleanText(it.notes ?? it.note ?? it.description ?? ''),
    }),
  );
};

/**
 * Extract high-level funding terms (rate, term, repayment, etc.) from the application.
 * @param {IFdApplicationType | undefined} app - Application object that may contain funding terms
 * @return {AskTerms} Normalized funding terms
 */
const normalizeTerms = (app?: IFdApplicationType): AskTerms => {
  const fa: any =
    (app as any)?.fundingAsk ??
    (app as any)?.financingRequest ??
    (app as any)?.funding ??
    {};

  return {
    currency: cleanText(fa.currency),
    interestRate: Number.isFinite(Number(fa.interestRate ?? fa.rate))
      ? Number(fa.interestRate ?? fa.rate)
      : undefined,
    termMonths: Number.isFinite(
      Number(fa.termMonths ?? fa.tenorMonths ?? fa.term),
    )
      ? Number(fa.termMonths ?? fa.tenorMonths ?? fa.term)
      : undefined,
    repayment: cleanText(fa.repaymentSchedule ?? fa.repayment ?? fa.frequency),
    graceMonths: Number.isFinite(Number(fa.graceMonths))
      ? Number(fa.graceMonths)
      : undefined,
  };
};

// const sectionTitleStyle = {
//   color: '#79716b',
//   fontSize: 12,
//   fontWeight: 500,
//   textTransform: 'uppercase' as const,
// };

export default function FundingAskCard({application}: Props) {
  const items = useMemo(() => normalizeItems(application), [application]);
  const terms = useMemo(() => normalizeTerms(application), [application]);

  const total = useMemo(
    () => items.reduce((s, r) => s + (r.cost || 0), 0),
    [items],
  );

  return (
    <Paper
      className="funding-ask-card"
      elevation={0}
      style={{padding: 16, border: '1px solid #e7e5e4', borderRadius: 8}}
    >
      {/* Heading */}
      <Box display="flex" justifyContent="space-between">
        <Typography className="funding-ask-heading">FUNDING ASK</Typography>
        <Tooltip title="Edit Funding Ask">
          <IconButton
            size="small"
            onClick={() =>
              reduxToggleSidePanel(true, {
                panelType: ESidePanelView.EDIT_FD_FUNDING_ASK,
                data: {
                  application: application as any,
                  applicationId: Number((application as any)?.id ?? 0),
                },
              })
            }
          >
            <EditIcon fontSize="inherit" />
          </IconButton>
        </Tooltip>
      </Box>
      <Divider className="heading-divider" />

      {/* Terms (if any) */}
      {(terms.interestRate ||
        terms.termMonths ||
        terms.repayment ||
        terms.graceMonths) && (
        <Box display="flex" gridGap={8} flexWrap="wrap" mb={1}>
          {typeof terms.interestRate === 'number' && (
            <Chip size="small" label={`Rate: ${terms.interestRate}%`} />
          )}
          {typeof terms.termMonths === 'number' && (
            <Chip size="small" label={`Term: ${terms.termMonths} mo`} />
          )}
          {terms.repayment && (
            <Chip size="small" label={`Repayment: ${terms.repayment}`} />
          )}
          {typeof terms.graceMonths === 'number' && (
            <Chip size="small" label={`Grace: ${terms.graceMonths} mo`} />
          )}
        </Box>
      )}

      {/* List of items */}
      {items.map((r) => (
        <Box key={r.id} className="funding-ask-row">
          <Typography className="funding-ask-label">
            {r.name || 'Funding item'}
          </Typography>
          <Typography className="funding-ask-value">
            {fmtCurrency(r.cost || 0)}
          </Typography>
        </Box>
      ))}

      {/* Total */}
      <Divider style={{margin: '8px 0'}} />
      <Typography className="funding-ask-total">
        TOTAL: {fmtCurrency(total || 0)}
        {terms.currency ? ` ${terms.currency}` : ''}
      </Typography>
    </Paper>
  );
}
