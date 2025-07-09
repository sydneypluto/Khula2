/* ------------ widget imports ------------ */
import type {ReactElement} from 'react';
import OrdersStatsWidget from './OrderStatsWidget/OrdersStatsWidget';
import OrdersCountWidget from './OrderCountWidget/OrdersCountWidget';
import FundingOverviewWidget from './FundingOverviewWidget/FundingOverviewWidget';
// import FarmersOverviewWidget        from './FarmersOverviewWidget/FarmersOverviewWidget';
import ProcurementOverviewWidget from './ProcurementOverviewWidget/ProcurementOverviewWidget';

import FarmRisksWidget from './FarmRisksWidget/FarmRisksWidget';
import FundingRequestsWidget from './FundingRequestsWidget/FundingRequestsWidget';
import InputFunnelNumberWidget from './InputFunnelNumberWidget/InputFunnelNumberWidget';
import InputFunnelRandsWidget from './InputFunnelRandsWidget/InputFunnelRandsWidget';
import ProductViewsWidget from './ProductViewsWidget/ProductViewsWidget';
import StoreViewsWidget from './StoreViewsWidget/StoreViewsWidget';
import TopInputProductsWidget from './TopInputProductsWidget/TopInputProductsWidget';

/* -----------------------------------------------------------------------------
   CENTRAL registry ► every widget component must appear here.
----------------------------------------------------------------------------- */
export const widgetComponentMap = {
  ordersStats: OrdersStatsWidget,
  ordersCount: OrdersCountWidget,
  fundingOverview: FundingOverviewWidget,
  // farmersOverview:    FarmersOverviewWidget,
  procurementOverview: ProcurementOverviewWidget,

  /* new */
  farmRisks: FarmRisksWidget,
  fundingRequests: FundingRequestsWidget,
  inputFunnelNumber: InputFunnelNumberWidget,
  inputFunnelRands: InputFunnelRandsWidget,
  productViews: ProductViewsWidget,
  storeViews: StoreViewsWidget,
  topInputProducts: TopInputProductsWidget,
} as const satisfies Record<string, () => ReactElement>;

/*  WdgId is now ALWAYS in-sync with the keys of widgetComponentMap */
export type WdgId = keyof typeof widgetComponentMap;
