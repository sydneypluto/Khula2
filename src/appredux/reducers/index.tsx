import { combineReducers } from "redux";
import user from "./reducer-user";
import sidepanel from "./reducer-sidepanel";
import cart from "./reducer-cart";

export default combineReducers({ 
    user,
    sidepanel,
    cart
});
