/* components/FinancialInformationTab/index.tsx
 * ─────────────────────────────────────────────────────────────
 *  Grid-based Financial-Information tab
 *  · MiniPLCard consumes historyYears + historyData from useFinancialData
 *  · All unused helpers and variables removed – compile-clean
 * ───────────────────────────────────────────────────────────── */

import React, {useEffect, useState} from 'react';
import {Box} from '@material-ui/core';

import {IFdApplicationType, IGenericType} from 'constants/interfaces';
import {apiGetFdOperatingExpenses} from 'constants/Api';

import {useFinancialData} from './hooks/useFinancialData';
import MiniPLCard from './cards/MiniPLCard';
import FundingAskCard from './cards/FundingAskCard';
import CropCardsGrid from './cards/CropCardsGrid';
import OperatingCostsCard from './cards/OperatingCostsCard/OperatingCostsCard';
import AssetsCard from './cards/AssetsCard';
import LiabilitiesCard from './cards/LiabilitiesCard';

import './FinancialInformationTab.scss';

/* ───────────────────────────────────────────────────────────── */

export interface FinancialInformationTabProps {
  application?: IFdApplicationType;
  // Called when an asset is added/updated to refresh the application in-place
  onAssetUpserted?: () => void;
}

export default function FinancialInformationTab({
  application,
  onAssetUpserted,
}: FinancialInformationTabProps) {
  /* fetch master list of operating-cost expense categories */
  const [allExpenses, setAllExpenses] = useState<IGenericType[]>([]);
  useEffect(() => {
    apiGetFdOperatingExpenses().then(setAllExpenses);
  }, []);

  /* central hook: builds every data artefact the tab needs */
  const {cropCards, opCost, revenueRows, historyYears, historyData} =
    useFinancialData(application);

  /* ───────── render ───────── */
  return (
    <Box className="financial-information-tab">
      {/* ❶  Financial-history (mini P/L) */}
      <Box className="financial-history-card">
        <MiniPLCard
          years={historyYears}
          data={historyData}
          application={application}
        />
      </Box>

      {/* ❷  Funding ask summary */}
      <FundingAskCard application={application} />

      {/* ❸  Per-crop gross-profit cards */}
      <Box className="projected-revenue-card">
        <CropCardsGrid cards={cropCards} application={application} />
      </Box>

      {/* ❹  Operating-costs breakdown (doughnut + editable grid) */}
      <OperatingCostsCard
        application={application}
        allExpenses={allExpenses}
        opCost={opCost}
        revenueRows={revenueRows}
      />

      {/* ❺  Assets */}
      <AssetsCard application={application} onAssetUpserted={onAssetUpserted} />

      {/* ❻  Liabilities */}
      <LiabilitiesCard application={application} />
    </Box>
  );
}
