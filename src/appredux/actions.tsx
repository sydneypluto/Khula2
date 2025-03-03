import {
  SET_USER,
  SET_PANEL_OPEN,
  SET_PRODUCTS,
  UPDATE_PRODUCT,
  UPDATE_PRODUCT_DEPOT_INFOS,
  SET_PRODUCT_DEPOT_INFOS,
  SET_SUB_SUB_CATEGORIES,
  SET_DEPOTS,
  UPDATE_DEPOT,
  SET_QUOTES,
  UPDATE_QUOTE,
  REMOVE_QUOTE,
  UPDATE_INVOICE,
  SET_INVOICES,
  SET_NOTIFICATIONS,
  UPDATE_NOTIFICATION,
  ADD_NOTIFICATION,
  ADD_PRODUCT,
  ADD_QUOTE,
  ADD_INVOICE,
  ADD_DEPOT,
  SET_PURCHASE_ORDERS,
  UPDATE_PURCHASE_ORDER,
  ADD_PURCHASE_ORDER,
  SET_PURCHASE_ORDER_STATUSES,
  SET_CREATE_PROGRAM_PROGRAM,
  CLEAR_CREATE_PROGRAM,
  ADD_CREATE_PROGRAM_LINE,
  UPDATE_CREATE_PROGRAM_LINE,
  REMOVE_CREATE_PROGRAM_LINE,
  MOVE_CREATE_PROGRAM_LINE_UP,
  MOVE_CREATE_PROGRAM_LINE_DOWN,
  // New action types for programs list:
  SET_PROGRAMS_LIST,
  ADD_PROGRAM,
  UPDATE_PROGRAM,
  REMOVE_PROGRAM,
  // New action types for applications:
  SET_APPLICATIONS_LIST,
  ADD_APPLICATION,
  UPDATE_APPLICATION,
  SET_CURRENT_APPLICATION,
} from './actionTypes';

import { STORE } from 'appredux';
import {
  ISupplierUserProfile,
  IPanelTypeInformation,
  IFarmInputProduct,
  IFarmInputProductDepotInfo,
  IFarmInputProductSubSubCategory,
  IDepot,
  IFarmInputQuote,
  IFarmInputInvoice,
  INotification,
  IFarmInputPurchaseOrder,
  IGenericType,
  IFarmInputProgramInput,
  IFarmInputProgramLineInput,
} from 'constants/interfaces';
import AuthenticatedUserService from 'services/AuthenticatedUserService';

export function reduxClearAll() {
  reduxSetUser(undefined);
  reduxSetProducts([]);
  reduxSetProductDepotInfos([]);
  reduxSetSubSubCategories([]);
  reduxSetDepots([]);
  reduxSetQuotes([]);
  reduxSetInvoices([]);
  reduxSetPurchaseOrders([]);
  reduxSetPurchaseOrderStatuses([]);
  reduxSetNotifications([]);
}

/**
 * Redux - Set user action
 * @param {any} payload
 * @return {any}
 */
export function reduxSetUser(payload?: ISupplierUserProfile | any) {
  AuthenticatedUserService.setUser(payload);
  return STORE.dispatch({
    type: SET_USER,
    payload: payload ? payload : {},
  });
}

/**
 * Redux - toggle side panel action
 * @param {boolean} open
 * @param {IPanelTypeInformation} panelInfo
 * @param {boolean} withoutOverlay
 * @return {any}
 */
export function reduxToggleSidePanel(
  open: boolean,
  panelInfo?: IPanelTypeInformation | null,
  withoutOverlay?: boolean,
) {
  return STORE.dispatch({
    type: SET_PANEL_OPEN,
    payload: {
      open,
      panelInfo,
      withoutOverlay,
    },
  });
}

export function reduxSetProducts(products: IFarmInputProduct[]) {
  return STORE.dispatch({
    type: SET_PRODUCTS,
    payload: products,
  });
}

export function reduxUpdateProduct(product: IFarmInputProduct) {
  return STORE.dispatch({
    type: UPDATE_PRODUCT,
    payload: product,
  });
}

export function reduxAddProduct(product: IFarmInputProduct) {
  return STORE.dispatch({
    type: ADD_PRODUCT,
    payload: product,
  });
}

export function reduxSetProductDepotInfos(
  productDepotInfos: IFarmInputProductDepotInfo[],
) {
  return STORE.dispatch({
    type: SET_PRODUCT_DEPOT_INFOS,
    payload: productDepotInfos,
  });
}

export function reduxUpdateProductDepotInfo(
  productDepotInfos: IFarmInputProductDepotInfo[],
) {
  return STORE.dispatch({
    type: UPDATE_PRODUCT_DEPOT_INFOS,
    payload: productDepotInfos,
  });
}

export function reduxSetSubSubCategories(
  subSubCategories: IFarmInputProductSubSubCategory[],
) {
  return STORE.dispatch({
    type: SET_SUB_SUB_CATEGORIES,
    payload: subSubCategories,
  });
}

export function reduxSetDepots(depots: IDepot[]) {
  return STORE.dispatch({
    type: SET_DEPOTS,
    payload: depots,
  });
}

export function reduxUpdateDepot(depot: IDepot) {
  return STORE.dispatch({
    type: UPDATE_DEPOT,
    payload: depot,
  });
}

export function reduxAddDepot(depot: IDepot) {
  return STORE.dispatch({
    type: ADD_DEPOT,
    payload: depot,
  });
}

export function reduxSetQuotes(quotes: IFarmInputQuote[]) {
  return STORE.dispatch({
    type: SET_QUOTES,
    payload: quotes,
  });
}

export function reduxUpdateQuote(quote: IFarmInputQuote) {
  return STORE.dispatch({
    type: UPDATE_QUOTE,
    payload: quote,
  });
}

export function reduxRemoveQuote(quoteId: string) {
  return STORE.dispatch({
    type: REMOVE_QUOTE,
    payload: quoteId,
  });
}

export function reduxAddQuote(quote: IFarmInputQuote) {
  return STORE.dispatch({
    type: ADD_QUOTE,
    payload: quote,
  });
}

export function reduxSetInvoices(invoices: IFarmInputInvoice[]) {
  return STORE.dispatch({
    type: SET_INVOICES,
    payload: invoices,
  });
}

export function reduxUpdateInvoice(invoice: IFarmInputInvoice) {
  return STORE.dispatch({
    type: UPDATE_INVOICE,
    payload: invoice,
  });
}

export function reduxAddInvoice(invoice: IFarmInputInvoice) {
  return STORE.dispatch({
    type: ADD_INVOICE,
    payload: invoice,
  });
}

export function reduxSetPurchaseOrders(
  purchaseOrders: IFarmInputPurchaseOrder[],
) {
  return STORE.dispatch({
    type: SET_PURCHASE_ORDERS,
    payload: purchaseOrders,
  });
}

export function reduxUpdatePurchaseOrder(
  purchaseOrder: IFarmInputPurchaseOrder,
) {
  return STORE.dispatch({
    type: UPDATE_PURCHASE_ORDER,
    payload: purchaseOrder,
  });
}

export function reduxAddPurchaseOrder(purchaseOrder: IFarmInputPurchaseOrder) {
  return STORE.dispatch({
    type: ADD_PURCHASE_ORDER,
    payload: purchaseOrder,
  });
}

export function reduxSetPurchaseOrderStatuses(
  purchaseOrderStatuses: IGenericType[],
) {
  return STORE.dispatch({
    type: SET_PURCHASE_ORDER_STATUSES,
    payload: purchaseOrderStatuses,
  });
}

export function reduxSetNotifications(notifications: INotification[]) {
  return STORE.dispatch({
    type: SET_NOTIFICATIONS,
    payload: notifications,
  });
}

export function reduxUpdateNotification(notification: INotification) {
  return STORE.dispatch({
    type: UPDATE_NOTIFICATION,
    payload: notification,
  });
}

export function reduxAddNotification(notification: INotification) {
  return STORE.dispatch({
    type: ADD_NOTIFICATION,
    payload: notification,
  });
}

/** Create Program-specific actions */
export function reduxClearCreateProgram() {
  return STORE.dispatch({
    type: CLEAR_CREATE_PROGRAM,
  });
}

export function reduxSetCreateProgram(program: IFarmInputProgramInput) {
  return STORE.dispatch({
    type: SET_CREATE_PROGRAM_PROGRAM,
    payload: program,
  });
}

export function reduxAddCreateProgramLine(
  programLine: IFarmInputProgramLineInput,
) {
  return STORE.dispatch({
    type: ADD_CREATE_PROGRAM_LINE,
    payload: programLine,
  });
}

export function reduxUpdateCreateProgramLine(
  programLine: IFarmInputProgramLineInput,
  index: number,
) {
  return STORE.dispatch({
    type: UPDATE_CREATE_PROGRAM_LINE,
    payload: { data: programLine, index },
  });
}

export function reduxRemoveCreateProgramLine(index: number) {
  return STORE.dispatch({
    type: REMOVE_CREATE_PROGRAM_LINE,
    payload: { index },
  });
}

export function reduxMoveCreateProgramLineUp(index: number) {
  return STORE.dispatch({
    type: MOVE_CREATE_PROGRAM_LINE_UP,
    payload: { index },
  });
}

export function reduxMoveCreateProgramLineDown(index: number) {
  return STORE.dispatch({
    type: MOVE_CREATE_PROGRAM_LINE_DOWN,
    payload: { index },
  });
}

/** Programs list actions (for multiple programs) */
export function reduxSetProgramsList(programs: IFarmInputProgramInput[]) {
  return STORE.dispatch({
    type: SET_PROGRAMS_LIST,
    payload: programs,
  });
}

export function reduxAddProgram(program: IFarmInputProgramInput) {
  return STORE.dispatch({
    type: ADD_PROGRAM,
    payload: program,
  });
}

export function reduxUpdateProgram(program: IFarmInputProgramInput) {
  return STORE.dispatch({
    type: UPDATE_PROGRAM,
    payload: program,
  });
}

export function reduxRemoveProgram(programId: string | number) {
  return STORE.dispatch({
    type: REMOVE_PROGRAM,
    payload: programId,
  });
}

/** Applications actions */
export function reduxSetApplicationsList(applications: any[]) {
  return STORE.dispatch({
    type: SET_APPLICATIONS_LIST,
    payload: applications,
  });
}

export function reduxAddApplication(application: any) {
  return STORE.dispatch({
    type: ADD_APPLICATION,
    payload: application,
  });
}

export function reduxUpdateApplication(application: any) {
  return STORE.dispatch({
    type: UPDATE_APPLICATION,
    payload: application,
  });
}

export function reduxSetCurrentApplication(applicationId: string) {
  return STORE.dispatch({
    type: SET_CURRENT_APPLICATION,
    payload: applicationId,
  });
}
