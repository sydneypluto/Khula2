import {SET_PANEL_OPEN} from '../actionTypes';
import {ISidePanel} from 'constants/interfaces';

const initialState: ISidePanel = {
  open: false,
  panelInfo: undefined,
  withoutOverlay: false,
};

export default function (state = initialState, action: any) {
  switch (action.type) {
    case SET_PANEL_OPEN: {
      const resp = Object.assign(state, action.payload);
      return JSON.parse(JSON.stringify(resp));
    }
    default:
      return state;
  }
}
