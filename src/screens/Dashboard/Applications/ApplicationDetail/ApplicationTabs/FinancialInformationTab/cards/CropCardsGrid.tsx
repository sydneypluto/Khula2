/* components/cards/CropCardsGrid.tsx
 * Read-only grid of projected crop revenue/costs per production plan.
 * Expects `cards` shaped like:
 *   {
 *     crop?: { id?: number|string; name?: string };
 *     hectares?: number;
 *     revenue?: number;
 *     grossProfit?: number;          // may be negative
 *     costs?: { id?: string|number; seed?: number; fertilizer?: number; chemical?: number };
 *   }[]
 */

import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Tooltip,
  IconButton,
  Divider,
} from '@material-ui/core';
import EditIcon from '@material-ui/icons/Edit';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faLeaf, faSeedling, faFlask} from '@fortawesome/pro-regular-svg-icons';
import {reduxToggleSidePanel} from 'appredux/actions';
import {ESidePanelView} from 'constants/index';
import {IFdApplicationType} from 'constants/interfaces';
import {fmtCurrency} from '../utils/format';

type CropCosts = {
  id?: string | number;
  seed?: number;
  fertilizer?: number;
  chemical?: number;
};

export type CropCardModel = {
  crop?: {id?: number | string; name?: string};
  hectares?: number;
  revenue?: number;
  grossProfit?: number; // allow negatives
  costs?: CropCosts;
};

type Props = {
  cards: CropCardModel[];
  application?: IFdApplicationType;
};

/* helpers */
const n = (v: any) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const pct = (num: number, den: number) => (den !== 0 ? (num / den) * 100 : 0);
const displayCurrency = (v: number) =>
  typeof v === 'number' ? fmtCurrency(v) : String(v);

const CropCard: React.FC<{
  model: CropCardModel;
  application?: IFdApplicationType;
}> = ({model, application}) => {
  const name = model?.crop?.name || 'Crop';
  const ha = n(model?.hectares);
  const rev = n(model?.revenue);
  const seed = n(model?.costs?.seed);
  const fert = n(model?.costs?.fertilizer);
  const chem = n(model?.costs?.chemical);
  const costsTotal = seed + fert + chem;

  // ✅ keep negatives if they exist; only compute if not provided
  const hasGPProp =
    typeof model?.grossProfit === 'number' &&
    Number.isFinite(model?.grossProfit as number);
  const gp = hasGPProp ? n(model?.grossProfit) : rev - costsTotal;

  const gm = pct(gp, rev);
  const gmTxt = Number.isFinite(gm) ? `${gm.toFixed(2)}%` : '—';

  const gpColor = gp < 0 ? '#E53935' : '#259D64';

  // no-op helper removed; using inline dispatch in the button click below

  return (
    <Paper
      className="crop-card"
      elevation={0}
      style={{
        border: '1px solid #e7e5e4',
        borderRadius: 8,
        padding: 16,
        background: '#fafafa',
      }}
    >
      {/* Header */}
      <Box className="crop-card-header" style={{alignItems: 'center'}}>
        <Box className="crop-icon-wrapper">
          <FontAwesomeIcon icon={faLeaf} />
        </Box>
        <Typography className="crop-title">
          {name} {ha ? `(${ha}Ha)` : ''}
        </Typography>
        <Tooltip title="Edit Production Costs">
          <IconButton
            size="small"
            onClick={() => {
              const appId = Number((application as any)?.id ?? 0);
              const existing = (application as any)?.productionCosts?.find(
                (pc: any) => String(pc?.id) === String(model?.costs?.id),
              );
              reduxToggleSidePanel(true, {
                panelType: ESidePanelView.EDIT_FD_PRODUCTION_COST,
                data: {
                  applicationId: appId,
                  productionCost: existing,
                  crop: model?.crop,
                },
              });
            }}
          >
            <EditIcon fontSize="inherit" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Gross profit */}
      <Box className="gp-row">
        <Box className="row-between">
          <Typography className="row-label heading-16">Gross profit</Typography>
          <Box style={{textAlign: 'right'}}>
            <Typography className="row-value" style={{color: gpColor}}>
              {displayCurrency(gp)}
            </Typography>
            {rev !== 0 && (
              <Typography className="gross-margin">{gmTxt}</Typography>
            )}
          </Box>
        </Box>
      </Box>

      {/* Revenue */}
      <Box className="revenue-row">
        <Box className="row-between">
          <Typography className="row-label heading-16">Revenue</Typography>
          <Typography className="row-value">{displayCurrency(rev)}</Typography>
        </Box>
      </Box>

      {/* Production costs */}
      <Typography className="prod-costs-title heading-16">
        Production costs
      </Typography>

      <Box className="cost-row">
        <Box className="cost-left">
          <FontAwesomeIcon
            icon={faLeaf}
            style={{color: '#267373', fontSize: 12, marginRight: 4}}
          />
          <Typography className="cost-label">Fertilizer</Typography>
        </Box>
        <Typography className="cost-value">{displayCurrency(fert)}</Typography>
      </Box>

      <Box className="cost-row">
        <Box className="cost-left">
          <FontAwesomeIcon
            icon={faSeedling}
            style={{color: '#267373', fontSize: 12, marginRight: 4}}
          />
          <Typography className="cost-label">Seed</Typography>
        </Box>
        <Typography className="cost-value">{displayCurrency(seed)}</Typography>
      </Box>

      <Box className="cost-row">
        <Box className="cost-left">
          <FontAwesomeIcon
            icon={faFlask}
            style={{color: '#267373', fontSize: 12, marginRight: 4}}
          />
          <Typography className="cost-label">Chemical</Typography>
        </Box>
        <Typography className="cost-value">{displayCurrency(chem)}</Typography>
      </Box>
    </Paper>
  );
};

export default function CropCardsGrid({cards, application}: Props) {
  const hasCards = Array.isArray(cards) && cards.length > 0;

  return (
    <Box>
      <Typography className="proj-rev-heading">
        PROJECTED REVENUE &amp; PRODUCTION COSTS
      </Typography>
      <Divider className="heading-divider" />

      {!hasCards && (
        <Box
          p={1.5}
          bgcolor="#fafaf9"
          border="1px solid #e7e5e4"
          borderRadius={8}
          textAlign="center"
        >
          <Typography style={{fontSize: 14, color: '#57534e'}}>
            No crop plans found.
          </Typography>
          <Typography style={{fontSize: 12, color: '#79716b'}}>
            Add production plans to see per-crop projections here.
          </Typography>
        </Box>
      )}

      {hasCards && (
        <Box className="cards-grid">
          {cards.map((c, idx) => (
            <CropCard
              key={(c.crop?.id as any) ?? idx}
              model={c}
              application={application}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
