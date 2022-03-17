import {SET_USER, SET_PANEL_OPEN} from './actionTypes';
import {STORE} from 'appredux';
import {
  ISupplierUserProfile,
  IPanelTypeInformation,
} from 'constants/interfaces';
import AuthenticatedUserService from 'services/AuthenticatedUserService';

/**
 * Redux - Set user action
 * @param {any} payload
 * @return {any}
 */
export function raSETUSER(payload?: ISupplierUserProfile | any) {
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
export function raTOGGLESIDEPANEL(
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
