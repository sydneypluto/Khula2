import { SET_USER, SET_PANEL_OPEN } from "./actionTypes"
import { STORE } from "appredux"
import { ISupplierUserProfile, IPanelTypeInformation } from 'constants/interfaces';

export const raSET_USER = (payload?: ISupplierUserProfile | any) => STORE.dispatch({
  type: SET_USER,
  payload: payload ? payload : {}
});

export const raTOGGLE_SIDEPANEL = (open: boolean, panelInfo?: IPanelTypeInformation, withoutOverlay?: boolean) => STORE.dispatch({
  type: SET_PANEL_OPEN,
  payload: {
    open,
    panelInfo,
    withoutOverlay
  }
});
