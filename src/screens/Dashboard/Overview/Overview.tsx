import React from 'react';
import {IRouteScreenProps} from 'constants/interfaces';
import {Button} from "@material-ui/core";
import AddIcon from '@material-ui/icons/Add';
import LocalShippingIcon from '@material-ui/icons/LocalShipping';
import {Link} from "react-router-dom";
import {OrderStatsCard} from "screens/Dashboard/Overview/OrderStatsCard";
import {OrderCountCard} from "screens/Dashboard/Overview/OrderCountCard";

const bannerImage = require("assets/images/overview-banner.png");
const aeci_logo = require("assets/images/aeci_logo.png");

export default class Overview extends React.Component<IRouteScreenProps>{

    render() {
        return (
            <div className="overview-container roboto">
                {/*todo make responsive*/}
                <div className="overview-banner-container">
                    <div className="overview-banner-img"><img src={bannerImage} alt={"banner-image"} /></div>
                    <div className="overview-banner-main-container row">
                        <div className="overview-banner-text-container">
                            <div className="overview-banner-title">Welcome to the Khula supplier dashboard</div>
                            <div className="overview-banner-subtitle">We are alpha testing, which means we will be gathering as much critical feedback as possible to build the best possible platform for you.</div>
                            <div className="overview-banner-subtitle">You can contact us at any time on supplier@khula.co.za or +27 79 190 8903</div>
                        </div>
                        <div className="overview-banner-partnership-container">
                            <div className="overview-banner-partnership-img"><img src={aeci_logo} alt={"AECI Plant Health"} /></div>
                            <div className="overview-banner-subtitle">In partnership with AECI Plant Health</div>
                        </div>
                    </div>
                </div>
                <div className="overview-body-container page-container">
                    <div className="overview-title">Welcome to your KHULA Dashboard</div>
                    <div className="summary-stats row">
                        <div className="k-col-6" style={{marginRight: "1rem"}}>
                            <OrderStatsCard/>
                        </div>
                        <div className="k-col-6">
                            <OrderCountCard/>
                        </div>
                    </div>
                    <div className="overview-subtitle">Quick Links</div>
                    <div className="quick-links row">
                        <Link to="/my-team" style={{ textDecoration: 'none' }}>
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                            >
                                Add Team Member
                            </Button>
                        </Link>
                        <Link to="/orders" style={{ textDecoration: 'none' }}>
                            <Button
                                variant="contained"
                                startIcon={<LocalShippingIcon />}
                            >
                                Orders
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        )
    }
}

