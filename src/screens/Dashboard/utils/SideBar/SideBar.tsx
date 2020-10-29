import React from "react"
import SideBarItem from './utils/SideBarItem';
import { raSET_USER } from "appredux/actions";
import { lshREMOVEAUTH } from 'constants/LocalStorageService';
import NavigationService from "constants/NavigationService";
import {Paper} from "@material-ui/core";
type SidebarProps={
    open?:boolean
    toggle?:(prop?:boolean)=>any
}
export default class Sidebar extends React.Component<SidebarProps> {
    state: {
        sidebarOpen: boolean
    } = {
        sidebarOpen: false
    }
    logout(){
        raSET_USER(undefined)
        lshREMOVEAUTH()
        NavigationService.navigate("/login")
    }
    toggle(){
        if(this.props.toggle){
            this.props.toggle()
        }
    }
    render() {
        const { open } = this.props
        return (
            <Paper className={`navmenu-container open`} >
                <div className="top-btns">
                    <SideBarItem to="/" title="Overview"/>
                    <SideBarItem to="/orders" title="Orders"/>
                    <SideBarItem to="/my-team" title="My Team"/>
                    {/*<SideBarItem to="/my-accounts" title="My Accounts"/>*/}
                    {/*<SideBarItem to="/products" title="Products"/>*/}
                    {/*<SideBarItem to="/your-farmers" title="Your Farmers"/>*/}
                    {/*<SideBarItem to="/analytics" title="Analytics"/>*/}
                    {/*<SideBarItem to="/vouchers" title="Vouchers"/>*/}
                </div>
                <div className="bottom-btns">
                    <div className="logout-btn btn" onClick={()=>this.logout()}>
                        <div className="btn-icon-container">
                            <span className={`icon icon-exit`}></span>
                        </div>
                        <div className="nav-title-container line-container">
                            <span className="nav-title">logout</span>
                        </div>
                    </div>
                </div>
            </Paper>
        );
    }
}
