/* eslint-disable react/jsx-key */
import React from 'react';
import {
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Divider,
} from '@material-ui/core';
import Lottie from 'react-lottie';
import animationData from 'assets/animations/loading-ai.json';
import {IAiBusinessPlan} from 'constants/interfaces';

import './BusinessPlanModal.scss';

/* ───────────────────── types ───────────────────── */
type Props = {
  open: boolean;
  loading: boolean;
  data?: IAiBusinessPlan;
  onClose: () => void;
  onDownload: () => void;
};

/* ─────────────────── helpers ──────────────────── */
const S = (txt: string) => (
  <Typography variant="subtitle2" className="section-title">
    {txt}
  </Typography>
);
const C: React.FC<React.PropsWithChildren<unknown>> = ({children}) => (
  <Box mb={3}>{children}</Box>
);
const toArray = <T,>(v: T | T[]): T[] => (Array.isArray(v) ? v : [v]);

/* Loader block reused from ProgramCreate.tsx */
const Loader = () => (
  <Box
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
    py={4}
  >
    <Lottie
      options={{
        loop: true,
        autoplay: true,
        animationData,
        rendererSettings: {preserveAspectRatio: 'xMidYMid slice'},
      }}
      height={220}
      width={220}
    />
    <Typography variant="body2" style={{marginTop: 12}}>
      Generating your business plan…
    </Typography>
  </Box>
);

/* ─────────────────── modal ──────────────────── */
export const BusinessPlanModal: React.FC<Props> = ({
  open,
  loading,
  data,
  onClose,
  onDownload,
}) => (
  <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
    <DialogTitle>AI Business Plan</DialogTitle>

    <DialogContent dividers className="modal-body">
      {loading && <Loader />}

      {!loading && data && (
        <Box display="flex" flexDirection="column">
          {/* ---------------- EXECUTIVE SUMMARY ---------------- */}
          <C>
            {S('Executive Summary')}
            <Typography variant="body2">{data.executiveSummary}</Typography>
          </C>

          {/* ---------------- COMPANY OVERVIEW ---------------- */}
          <C>
            {S('Company Overview')}
            <Typography variant="body2">
              <strong>Owner:</strong> {data.companyOverview.owner}
              <br />
              <strong>Experience:</strong> {data.companyOverview.experience}
              <br />
              <strong>Farm:</strong> {data.companyOverview.farmName}
              <br />
              <strong>Land:</strong> {data.companyOverview.landDetails}
              <br />
              <strong>Water Rights:</strong>{' '}
              {data.companyOverview.waterRights ? 'Yes' : 'No'}
            </Typography>
          </C>

          <Divider />

          {/* ---------------- ASSETS ---------------- */}
          <C>
            {S('Assets')}
            <Typography variant="body2" className="italic">
              {data.assets.description.notes}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.assets.content).map((a, i) => (
                <li key={i}>
                  {a.name} – R{Number(a.value).toLocaleString()} ({a.year},{' '}
                  {a.condition})
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- LIABILITIES ---------------- */}
          <C>
            {S('Liabilities')}
            <Typography variant="body2" className="italic">
              {data.liabilities.description.notes}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.liabilities.content).map((l, i) => (
                <li key={i}>
                  {l.name}: limit R{l.limit.toLocaleString()}, balance R
                  {l.balance.toLocaleString()}, installment R
                  {l.installment.toLocaleString()}
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- FUNDING REQUEST ---------------- */}
          <C>
            {S('Funding Request')}
            <Typography variant="body2" className="italic">
              {data.fundingRequest.description.notes}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.fundingRequest.content).map((f, i) => (
                <li key={i}>
                  {f.name}: R{Number(f.value).toLocaleString()}
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- PRODUCTION PLAN ---------------- */}
          <C>
            {S('Production Plan')}
            <Typography variant="body2" className="italic">
              {data.productionPlan.description.notes}
            </Typography>
            {toArray(data.productionPlan.content).map((p, i) => (
              <Typography key={i} variant="body2" paragraph>
                {p.hectares} ha of {p.crop} (est. {p.estimatedYieldTPerHectare}
                t/ha @ R{p.estimatedPricePerT}/t) – planting
                {new Date(p.plantingDate).toLocaleDateString()}
              </Typography>
            ))}
          </C>

          {/* ---------------- PRODUCTION COSTS ---------------- */}
          <C>
            {S('Production Costs')}
            <Typography variant="body2" className="italic">
              {data.productionCosts.description.notes}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.productionCosts.content).map((c, i) => (
                <li key={i}>
                  {c.name}: R{Number(c.value).toLocaleString()}
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- OPERATING COSTS ---------------- */}
          <C>
            {S('Operating Costs')}
            <Typography variant="body2" className="italic">
              {data.operatingCosts.description.notes}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.operatingCosts.content).map((o, i) => (
                <li key={i}>
                  {o.name}: R{Number(o.value).toLocaleString()}
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- FINANCIAL PROJECTIONS ---------------- */}
          <C>
            {S('Financial Projections')}
            <Typography variant="body2" className="italic">
              {data.financialProjections.description.notes}
            </Typography>
            {toArray(data.financialProjections.content).map((fp, i) => (
              <Typography key={i} variant="body2">
                Revenue R{fp.revenue.toLocaleString()} – Costs R
                {fp.costs.toLocaleString()} ⇒ Net R
                {fp.netProfit.toLocaleString()}
              </Typography>
            ))}
          </C>

          {/* ---------------- TEAM ---------------- */}
          <C>
            {S('Team')}
            <Typography variant="body2" className="italic">
              {data.team.description.notes}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.team.content).map((t, i) => (
                <li key={i}>
                  {t.name} – {t.role}
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- CUSTOMERS ---------------- */}
          <C>
            {S('Customers')}
            <Typography variant="body2" className="italic">
              {data.customers.description.notes}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.customers.content).map((c, i) => (
                <li key={i}>
                  {c.name}: {c.crops.join(', ')}
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- SUPPLIERS ---------------- */}
          <C>
            {S('Suppliers')}
            <Box component="ul" pl={2}>
              {toArray(data.suppliers).map((s, i) => (
                <li key={i}>
                  {s.name}: {s.crops.join(', ')}
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- STRENGTHS / WEAKNESSES ---------------- */}
          <C>
            {S('Application Strengths')}
            <Box component="ul" pl={2}>
              {data.applicationStrengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </Box>
          </C>
          <C>
            {S('Application Weaknesses')}
            <Box component="ul" pl={2}>
              {data.applicationWeaknesses.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </Box>
          </C>

          {/* ---------------- RISK MITIGATION ---------------- */}
          <C>
            {S('Risk Mitigation')}
            <Typography variant="body2" className="italic">
              {data.applicationMitigation.description}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.applicationMitigation.content).map((m, i) => (
                <li key={i}>
                  <strong>{m.risk}:</strong> {m.mitigation}
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- PRODUCTION HISTORY ---------------- */}
          <C>
            {S('Production History')}
            <Typography variant="body2" className="italic">
              {data.productionHistory.description.notes}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.productionHistory.content).map((h, i) => (
                <li key={i}>
                  {h.year}: {h.hectares} ha of {h.crop} @ {h.yield} t/ha
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- FINANCIAL HISTORY ---------------- */}
          <C>
            {S('Financial History')}
            <Typography variant="body2" className="italic">
              {data.financialHistory.description.notes}
            </Typography>
            <Box component="ul" pl={2}>
              {toArray(data.financialHistory.content).map((f, i) => (
                <li key={i}>
                  {f.year}: Revenue R{f.revenue.toLocaleString()} – Costs R
                  {f.costs.toLocaleString()} ⇒ Net R
                  {f.netProfit.toLocaleString()}
                </li>
              ))}
            </Box>
          </C>

          {/* ---------------- CONCLUSION ---------------- */}
          <C>
            {S('Conclusion & Recommendations')}
            <Typography variant="body2">
              {data.conclusion.description}
            </Typography>
            <Typography variant="body2" style={{marginTop: 4}}>
              <strong>Recommendations:</strong>{' '}
              {data.conclusion.recommendations}
            </Typography>
          </C>
        </Box>
      )}
    </DialogContent>

    <DialogActions>
      <Button
        onClick={onDownload}
        color="primary"
        variant="contained"
        disabled={loading || !data}
      >
        Download Business Plan
      </Button>
      <Button onClick={onClose} color="primary" variant="contained">
        Close
      </Button>
    </DialogActions>
  </Dialog>
);
