/* components/cards/LiabilitiesCard.tsx
 * ─────────────────────────────────────────────────────────────
 * Liabilities card — renders two-up tiles with status chip and
 * three amounts, like the “correct” design.
 * Includes a normalizer for flexible backend shapes.
 * ───────────────────────────────────────────────────────────── */
import React, {useMemo} from 'react';
import {
  Box,
  Paper,
  Typography,
  Divider,
  IconButton,
  Tooltip as MuiTooltip,
} from '@material-ui/core';
import EditIcon from '@material-ui/icons/Edit';

import {IFdApplicationType} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {ESidePanelView} from 'constants/index';
import {fmtCurrency} from '../utils/format';

type Props = {application?: IFdApplicationType};

type NormalizedLiability = {
  id: string | number;
  typeName: string;
  lender?: string;
  originalAmount?: number; // credit limit / principal
  outstandingAmount?: number; // current balance / outstanding
  installmentAmount?: number; // monthly installment
  inArrears: boolean; // status chip
};

const nnum = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

const normalizeLiabilities = (
  app?: IFdApplicationType,
): NormalizedLiability[] => {
  const candidates: any[] =
    (app as any)?.liabilities ??
    (app as any)?.balanceSheet?.liabilities ??
    (app as any)?.financialPosition?.liabilities ??
    (app as any)?.financials?.liabilities ??
    [];

  if (!Array.isArray(candidates)) return [];

  return candidates.map((l: any, i: number): NormalizedLiability => {
    const statusStr = String(l.status ?? '').toLowerCase();
    const arrears =
      Boolean(l.inArrears ?? l.arrears ?? l.isOverdue) ||
      statusStr.includes('overdue') ||
      statusStr.includes('arrears');

    return {
      id: l.id ?? i,
      typeName:
        l.liabilityAccountType?.name ??
        l.name ??
        l.liabilityName ??
        l.type ??
        'Liability',
      lender: l.lender ?? l.bank ?? l.provider ?? '',
      originalAmount:
        nnum(l.creditLimitAmount) ??
        nnum(l.originalAmount) ??
        nnum(l.limit) ??
        nnum(l.principal) ??
        nnum(l.amountOriginal),
      outstandingAmount:
        nnum(l.currentBalanceLimit) ??
        nnum(l.outstanding) ??
        nnum(l.amountOutstanding) ??
        nnum(l.balance) ??
        nnum(l.amount),
      installmentAmount:
        nnum(l.monthlyInstallmentAmount) ??
        nnum(l.installment) ??
        nnum(l.payment) ??
        nnum(l.repayment),
      inArrears: arrears,
    };
  });
};

export default function LiabilitiesCard({application}: Props) {
  const rows = useMemo(() => normalizeLiabilities(application), [application]);

  const handleEditLiabilities = () => {
    reduxToggleSidePanel(true, {
      panelType: ESidePanelView.EDIT_FD_LIABILITIES,
      data: {
        applicationId: application?.id ? parseInt(String(application.id)) : -1,
        liabilities: (application as any)?.liabilities || [],
      },
    });
  };

  return (
    <Paper className="liabilities-card" elevation={0}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography className="liabilities-heading">LIABILITIES</Typography>
        <MuiTooltip title="Edit Liabilities">
          <IconButton size="small" onClick={handleEditLiabilities}>
            <EditIcon fontSize="inherit" />
          </IconButton>
        </MuiTooltip>
      </Box>

      <Divider className="heading-divider" />

      <Box className="liabilities-grid">
        {rows.map((liab) => {
          const statusClass = liab.inArrears ? 'overdue' : 'current';
          return (
            <Paper key={liab.id} className="liability-item" elevation={0}>
              {/* Top: type + status */}
              <Box className="liability-top-row">
                <Typography className="liability-type">
                  {liab.typeName}
                </Typography>
                <Box className={`liability-status ${statusClass}`}>
                  {statusClass}
                </Box>
              </Box>

              {/* Lender */}
              {liab.lender ? (
                <Typography className="liability-lender">
                  {liab.lender}
                </Typography>
              ) : null}

              {/* Three-column details */}
              <Box className="liability-details-row">
                <Box className="detail-col">
                  <Typography className="detail-label">
                    Original amount
                  </Typography>
                  <Typography className="detail-value">
                    {fmtCurrency(liab.originalAmount ?? 0)}
                  </Typography>
                </Box>

                <Box className="detail-col">
                  <Typography className="detail-label">
                    Amount outstanding
                  </Typography>
                  <Typography className="detail-value">
                    {fmtCurrency(liab.outstandingAmount ?? 0)}
                  </Typography>
                </Box>

                <Box className="detail-col">
                  <Typography className="detail-label">
                    Installment amount
                  </Typography>
                  <Typography className="detail-value">
                    {fmtCurrency(liab.installmentAmount ?? 0)}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          );
        })}
      </Box>
    </Paper>
  );
}
