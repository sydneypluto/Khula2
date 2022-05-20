import {combineReducers} from 'redux';
import user from './reducer-user';
import sidepanel from './reducer-sidepanel';
import products from './reducer-products';
import productDepotInfos from './reducer-product-depot-info';
import subSubCategories from './reducer-sub-sub-categories';

export default combineReducers({
  user,
  sidepanel,
  products,
  productDepotInfos,
  subSubCategories,
});
