import {SET_CART} from '../actionTypes';

const initialState = {
  cart: [],
};

export default function (state = initialState, action: any) {
  switch (action.type) {
    case SET_CART: {
      const resp = Object.assign(state, action.payload);
      return JSON.parse(JSON.stringify(resp));
    }
    default:
      return state;
  }
}
