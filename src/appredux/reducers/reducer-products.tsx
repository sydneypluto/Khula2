import {SET_PRODUCTS, UPDATE_PRODUCT} from '../actionTypes';
import {IFarmInputProduct} from 'constants/interfaces';

const initialState: IFarmInputProduct[] = [];

export default function (
  state = initialState,
  action: {type: string; payload: any},
) {
  switch (action.type) {
    case SET_PRODUCTS: {
      const products: IFarmInputProduct[] = action.payload || [];
      return products.map((product) => ({...product}));
    }

    case UPDATE_PRODUCT: {
      const productUpdate: IFarmInputProduct = action.payload;
      if (!productUpdate) return state;
      return state.map((product) => {
        if (product.id === productUpdate.id) return {...productUpdate};
        return product;
      });
    }

    default:
      return state;
  }
}
