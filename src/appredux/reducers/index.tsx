import {combineReducers} from 'redux';
import user from './reducer-user';
import sidepanel from './reducer-sidepanel';

export default combineReducers({
  user,
  sidepanel,
});
