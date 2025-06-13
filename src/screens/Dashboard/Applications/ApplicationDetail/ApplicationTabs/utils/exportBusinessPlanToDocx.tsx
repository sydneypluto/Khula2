import {saveAs} from 'file-saver';
import {Document, Packer, Paragraph, HeadingLevel, TextRun} from 'docx';
import {IAiBusinessPlan} from 'constants/interfaces';

/* eslint-disable max-len */

/* ───────────── helpers ───────────── */
const arr = <T,>(v: T | T[]): T[] => (Array.isArray(v) ? v : [v]);

const h1 = (text: string) =>
  new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: {before: 240, after: 160}, // ← extra space
  });

const p = (text = '') => new Paragraph(text);

const bullet = (text: string) =>
  new Paragraph({
    children: [new TextRun(text)],
    bullet: {level: 0},
  });

const spacer = () => new Paragraph({spacing: {after: 200}});

export async function exportBusinessPlanToDocx(plan: IAiBusinessPlan) {
  const doc = new Document({
    sections: [
      {
        children: [
          /* ───────── EXECUTIVE SUMMARY ───────── */
          h1('Executive Summary'),
          spacer(),
          p(plan.executiveSummary),

          /* ───────── COMPANY OVERVIEW ───────── */
          h1('Company Overview'),
          spacer(),
          p(`Owner: ${plan.companyOverview.owner}`),
          p(`Experience: ${plan.companyOverview.experience}`),
          p(`Farm: ${plan.companyOverview.farmName}`),
          p(`Land: ${plan.companyOverview.landDetails}`),
          p(`Water Rights: ${plan.companyOverview.waterRights ? 'Yes' : 'No'}`),

          /* ───────── ASSETS ───────── */
          h1('Assets'),
          spacer(),
          p(plan.assets.description.notes),
          ...arr(plan.assets.content).map((a) =>
            bullet(
              `${a.name} – R${Number(a.value).toLocaleString()} (${a.year}, ${
                a.condition
              })`,
            ),
          ),

          /* ───────── LIABILITIES ───────── */
          h1('Liabilities'),
          spacer(),
          p(plan.liabilities.description.notes),
          ...arr(plan.liabilities.content).map((l) =>
            bullet(
              `${l.name}: limit R${l.limit.toLocaleString()}, 
              balance R${l.balance.toLocaleString()}, 
              installment R${l.installment.toLocaleString()}`,
            ),
          ),

          /* ───────── FUNDING REQUEST ───────── */
          h1('Funding Request'),
          spacer(),
          p(plan.fundingRequest.description.notes),
          ...arr(plan.fundingRequest.content).map((f) =>
            bullet(`${f.name}: R${Number(f.value).toLocaleString()}`),
          ),

          /* ───────── PRODUCTION PLAN ───────── */
          h1('Production Plan'),
          spacer(),
          p(plan.productionPlan.description.notes),
          ...arr(plan.productionPlan.content).map((pItem) =>
            bullet(
              `${pItem.hectares} ha of ${pItem.crop} (est. ${
                pItem.estimatedYieldTPerHectare
              } t/ha @ R${pItem.estimatedPricePerT}/t) – planting ${new Date(
                pItem.plantingDate,
              ).toLocaleDateString()}`,
            ),
          ),

          /* ───────── PRODUCTION COSTS ───────── */
          h1('Production Costs'),
          spacer(),
          p(plan.productionCosts.description.notes),
          ...arr(plan.productionCosts.content).map((c) =>
            bullet(`${c.name}: R${Number(c.value).toLocaleString()}`),
          ),

          /* ───────── OPERATING COSTS ───────── */
          h1('Operating Costs'),
          spacer(),
          p(plan.operatingCosts.description.notes),
          ...arr(plan.operatingCosts.content).map((o) =>
            bullet(`${o.name}: R${Number(o.value).toLocaleString()}`),
          ),

          /* ───────── FINANCIAL PROJECTIONS ───────── */
          h1('Financial Projections'),
          spacer(),
          p(plan.financialProjections.description.notes),
          ...arr(plan.financialProjections.content).map((fp) =>
            bullet(
              `Revenue R${fp.revenue.toLocaleString()} – Costs R${fp.costs.toLocaleString()} ⇒ Net R${fp.netProfit.toLocaleString()}`,
            ),
          ),

          /* ───────── TEAM ───────── */
          h1('Team'),
          spacer(),
          p(plan.team.description.notes),
          ...arr(plan.team.content).map((t) => bullet(`${t.name} – ${t.role}`)),

          /* ───────── CUSTOMERS ───────── */
          h1('Customers'),
          spacer(),
          p(plan.customers.description.notes),
          ...arr(plan.customers.content).map((c) =>
            bullet(`${c.name}: ${c.crops.join(', ')}`),
          ),

          /* ───────── SUPPLIERS ───────── */
          h1('Suppliers'),
          spacer(),
          ...arr(plan.suppliers).map((s) =>
            bullet(`${s.name}: ${s.crops.join(', ')}`),
          ),

          /* ───────── STRENGTHS / WEAKNESSES ───────── */
          h1('Application Strengths'),
          spacer(),
          ...plan.applicationStrengths.map((s) => bullet(s)),
          h1('Application Weaknesses'),
          spacer(),
          ...plan.applicationWeaknesses.map((w) => bullet(w)),

          /* ───────── RISK MITIGATION ───────── */
          h1('Risk Mitigation'),
          spacer(),
          p(plan.applicationMitigation.description),
          ...arr(plan.applicationMitigation.content).map((m) =>
            bullet(`${m.risk}: ${m.mitigation}`),
          ),

          /* ───────── PRODUCTION HISTORY ───────── */
          h1('Production History'),
          spacer(),
          p(plan.productionHistory.description.notes),
          ...arr(plan.productionHistory.content).map((h) =>
            bullet(
              `${h.year}: ${h.hectares} ha of ${h.crop} @ ${h.yield} t/ha`,
            ),
          ),

          /* ───────── FINANCIAL HISTORY ───────── */
          h1('Financial History'),
          spacer(),
          p(plan.financialHistory.description.notes),
          ...arr(plan.financialHistory.content).map((f) =>
            bullet(
              `${
                f.year
              }: Revenue R${f.revenue.toLocaleString()} – Costs R${f.costs.toLocaleString()} ⇒ Net R${f.netProfit.toLocaleString()}`,
            ),
          ),

          /* ───────── CONCLUSION & RECOMMENDATIONS ───────── */
          h1('Conclusion & Recommendations'),
          spacer(),
          p(plan.conclusion.description),
          p(`Recommendations: ${plan.conclusion.recommendations}`),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `business-plan-${new Date().toISOString().slice(0, 10)}.docx`);
}
