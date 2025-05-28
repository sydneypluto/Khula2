// appredux/reducers/index.ts
import {combineReducers} from 'redux';
import user from './reducer-user';
import sidepanel from './reducer-sidepanel';
import products from './reducer-products';
import productDepotInfos from './reducer-product-depot-info';
import subSubCategories from './reducer-sub-sub-categories';
import depots from './reducer-depots';
import quotes from './reducer-quotes';
import invoices from './reducer-invoices';
import purchaseOrders from './reducer-purchase-orders';
import purchaseOrderStatuses from './reducer-purchase-order-statuses';
import notifications from './reducer-notifications';
import createProgram from './reducer-create-program';
import programs from './reducer-programs';
import applications from './reducer-applications';

/* ---------- combine all slices ---------- */
const rootReducer = combineReducers({
  user,
  sidepanel,
  products,
  productDepotInfos,
  subSubCategories,
  depots,
  quotes,
  invoices,
  purchaseOrders,
  purchaseOrderStatuses,
  notifications,
  createProgram,
  programs,
  applications,
});

/* ---------- expose RootState type for typed selectors ---------- */
export type RootState = ReturnType<typeof rootReducer>;

/* ---------- default export stays the same ---------- */
export default rootReducer;
