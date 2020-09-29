import React from 'react'
import { Switch, Route } from 'react-router-dom'
import { connect } from 'react-redux';
import Sidebar from './utils/SideBar/SideBar';
import Header from './utils/Header/Header';
import SidePanel from './utils/SidePanel/SidePanel';
import Overview from './Overview/Overview';
import Accounts from './Accounts/Accounts';
import Deliveries from './Deliveries/Deliveries';
import Products from './Products/Products';
import Farmers from './Farmers/Farmers';
import Analytics from './Analytics/Analytics';
import Vouchers from './Vouchers/Vouchers';
import {Team} from "screens/Dashboard/Team/Team";

type DashboardProps = {
    history?:any
}

class Dashboard extends React.Component<DashboardProps> {
    state:{
        open:boolean
    }={
        open:false
    }
    render() {
        const { open } = this.state
        return (
            <div className="dashboard-container roboto">
                <div className="header-section">
                    <Header />
                </div>
                <div className="sidebar-content-section">
                    <div className={`sidebar-section open`}>
                        <Sidebar/>
                    </div>
                    <div className={`content-section open`}>
                        <Switch>
                            <Route path="/" exact component={Overview} />
                            <Route path="/my-accounts" exact component={Accounts}/>
                            <Route path="/deliveries" exact component={Deliveries}/>
                            <Route path="/products" exact component={Products}/>
                            <Route path="/your-farmers" exact component={Farmers}/>
                            <Route path="/analytics" exact component={Analytics}/>
                            <Route path="/vouchers" exact component={Vouchers}/>
                            <Route path="/my-team" exact component={Team}/>
                        </Switch>
                    </div>
                    <div className="right-sidebar-section">
                        <SidePanel/>
                    </div>
                </div>

            </div>
        )
    }
}

function mapStateToProps(state: any) {
    return ({
    });
}
export default connect(mapStateToProps)(Dashboard) 