/* components/cards/AssetsCard.tsx
 * ─────────────────────────────────────────────────────────────
 * Assets card — renders green tiles like the “correct” design.
 * Supports several backend shapes via a small normalizer.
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
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faChevronDown} from '@fortawesome/pro-regular-svg-icons';

import {IFdApplicationType} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {ESidePanelView} from 'constants/index';

type Props = {application?: IFdApplicationType; onAssetUpserted?: () => void};

type NormalizedAsset = {
  id: string | number;
  title: string;
  year?: string | number;
  value?: number;
  condition?: string;
  description?: string;
};

const nnum = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

const normalizeAssets = (app?: IFdApplicationType): NormalizedAsset[] => {
  const candidates: any[] =
    (app as any)?.assets ??
    (app as any)?.balanceSheet?.assets ??
    (app as any)?.financialPosition?.assets ??
    (app as any)?.financials?.assets ??
    [];

  if (!Array.isArray(candidates)) return [];

  return candidates.map((a: any, i: number): NormalizedAsset => {
    const title =
      a.description ?? a.name ?? a.assetName ?? a.model ?? a.make ?? 'Asset';
    const value =
      nnum(a.value) ??
      nnum(a.amount) ??
      nnum(a.bookValue) ??
      nnum(a.fairValue) ??
      nnum(a.balance);
    return {
      id: a.id ?? i,
      title: String(title),
      year: a.year ?? a.acquiredYear ?? a.purchaseYear,
      value,
      condition: a.condition ?? a.state ?? a.grade,
      description: a.description ?? a.note ?? a.notes ?? '',
    };
  });
};

export default function AssetsCard({application, onAssetUpserted}: Props) {
  const assets = useMemo(() => normalizeAssets(application), [application]);

  const handleEditAssets = () => {
    reduxToggleSidePanel(true, {
      panelType: ESidePanelView.EDIT_FD_ASSETS,
      data: {
        applicationId: application?.id ? parseInt(String(application.id)) : -1,
        farmId: application?.farm?.id
          ? parseInt(String(application.farm.id))
          : -1,
        assets: (application as any)?.assets || [],
        onAssetUpserted,
      },
    });
  };

  return (
    <Paper className="assets-card" elevation={0}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography className="assets-heading">ASSETS</Typography>
        <MuiTooltip title="Edit Assets">
          <IconButton size="small" onClick={handleEditAssets}>
            {/* same icon size/placement as other cards */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"
                fill="#0f766e"
              />
              <path
                d="M20.71 7.04a1.003 1.003 0 000-1.42l-2.34-2.34a1.003 1.003 0 00-1.42 0l-1.83 1.83
                3.75 3.75 1.84-1.82z"
                fill="#0f766e"
              />
            </svg>
          </IconButton>
        </MuiTooltip>
      </Box>

      <Divider className="heading-divider" />

      <Box className="assets-grid">
        {assets.map((asset) => {
          const infoBits = [
            asset.year ? String(asset.year) : '',
            asset.value != null
              ? `R${Number(asset.value).toLocaleString()}`
              : 'R0',
            asset.condition ? String(asset.condition).toUpperCase() : '',
          ].filter(Boolean);

          return (
            <Paper key={asset.id} className="asset-item" elevation={0}>
              <Box className="asset-row">
                <FontAwesomeIcon icon={faChevronDown} className="asset-icon" />
                <Typography className="asset-name">{asset.title}</Typography>
              </Box>
              <Typography className="asset-info">
                {infoBits.join(' | ')}
              </Typography>
            </Paper>
          );
        })}
      </Box>
    </Paper>
  );
}
