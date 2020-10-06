import React from 'react';
import { IRouteScreenProps } from 'constants/interfaces';
import {
    Button,
    IconButton,
    LinearProgress,
    List,
    ListItem,
    ListItemSecondaryAction,
    ListItemText,
    withStyles
} from "@material-ui/core";
import AddIcon from '@material-ui/icons/Add';
import LocalShippingIcon from '@material-ui/icons/LocalShipping';
import {Link} from "react-router-dom";
import Card from '@material-ui/core/Card';
import CardActions from '@material-ui/core/CardActions';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';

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
                        <div className="k-col-6 mx-2">
                            <OrderStatsCard/>
                        </div>
                        <div className="k-col-6 mx-2">
                            <OrderSummary/>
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

function OrderStatsCard() {

    return (
        <Card className="order-stats-card">
            <CardContent>
                <Typography className="order-stats-card-title" color="textSecondary" gutterBottom>
                    Order Summary
                </Typography>
                <div className="order-stats-card-subtitle-container">
                    <Typography className="stat">+2000</Typography>
                    <Typography className="text">Orders</Typography>
                </div>
                <div className="summary-stats-container">
                    <div className="stat-container">
                        <div className="row">
                            <div className="title">Today</div>
                            <ArrowDownwardIcon className="icon" fontSize="small"/>
                        </div>
                        <div className="stat-line row">
                            <Typography className="stat">30</Typography>
                            <Typography className="text">orders</Typography>
                        </div>
                        <BorderLinearProgress variant="determinate" value={10}/>
                    </div>
                    <div className="stat-container">
                        <div className="row">
                            <div className="title">Yesterday</div>
                            <ArrowUpwardIcon className="icon" fontSize="small"/>
                        </div>
                        <div className="stat-line row">
                            <Typography className="stat">55</Typography>
                            <Typography className="text">orders</Typography>
                        </div>
                        <BorderLinearProgress variant="determinate" value={20}/>
                    </div>
                    <div className="stat-container">
                        <div className="row">
                            <div className="title">Last Month</div>
                            <ArrowUpwardIcon className="icon" fontSize="small"/>
                        </div>
                        <div className="stat-line row">
                            <Typography className="stat">120</Typography>
                            <Typography className="text">orders</Typography>
                        </div>
                        <BorderLinearProgress variant="determinate" value={80}/>
                    </div>
                </div>
            </CardContent>
            <CardActions>
                <Link to="/orders" style={{ textDecoration: 'none' }}>
                    <Button className="button" size="small">All orders</Button>
                </Link>
            </CardActions>
        </Card>
    );
}

const BorderLinearProgress = withStyles((theme) => ({
    root: {
        height: 8,
        borderRadius: 5,
    },
    colorPrimary: {
        backgroundColor: '#83be8b',
    },
    bar: {
        borderRadius: 5,
        backgroundColor: '#ffffff',
    },
}))(LinearProgress);

function OrderSummary() {

    return (
        <Card className="order-summary-card">
            <CardContent>
                <List dense>
                    <Link to="/orders" className="list-item">
                        <ListItem button>
                            <ListItemText primary="13 orders to fulfil"/>
                            <ListItemSecondaryAction>
                                <IconButton edge="end" aria-label="delete">
                                    <ChevronRightIcon />
                                </IconButton>
                            </ListItemSecondaryAction>
                        </ListItem>
                    </Link>
                    <Link to="/orders" className="list-item">
                        <ListItem button>
                            <ListItemText primary="5 paid orders"/>
                            <ListItemSecondaryAction>
                                <IconButton edge="end" aria-label="delete">
                                    <ChevronRightIcon />
                                </IconButton>
                            </ListItemSecondaryAction>
                        </ListItem>
                    </Link>
                    <Link to="/orders" className="list-item">
                        <ListItem button>
                            <ListItemText primary="5 unpaid orders"/>
                            <ListItemSecondaryAction>
                                <IconButton edge="end" aria-label="delete">
                                    <ChevronRightIcon />
                                </IconButton>
                            </ListItemSecondaryAction>
                        </ListItem>
                    </Link>
                </List>
            </CardContent>
        </Card>
    );
}

