import {Button, IconButton, LinearProgress, withStyles} from "@material-ui/core";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import Typography from "@material-ui/core/Typography";
import ArrowDownwardIcon from "@material-ui/icons/ArrowDownward";
import ArrowUpwardIcon from "@material-ui/icons/ArrowUpward";
import {Link} from "react-router-dom";
import React from "react";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";

export function OrderStatsCard() {

    return (
        <Card className="order-stats-card">
            <CardContent>
                <div className="title-row">
                    <Typography className="order-stats-card-title" color="textSecondary" gutterBottom>
                        Order Summary
                    </Typography>
                    <Link to="/orders" style={{textDecoration: 'none'}}>
                        <div className="action-btn">
                            <Button className="button" size="small">Go to orders</Button>
                            <IconButton style={{color: "white"}}>
                                <ChevronRightIcon/>
                            </IconButton>
                        </div>
                    </Link>
                </div>
                <div className="order-stats-card-subtitle-container">
                    <Typography className="stat">+2000</Typography>
                    <Typography className="text">Orders</Typography>
                </div>
                <div className="summary-stats-container">
                    <div className="stat-container">
                        <div className="title-row row">
                            <div className="title">Today</div>
                            <ArrowDownwardIcon className="icon today-icon" fontSize="small"/>
                        </div>
                        <div className="stat-line row">
                            <Typography className="stat">30</Typography>
                            <Typography className="text">orders</Typography>
                        </div>
                        <BorderLinearProgress variant="determinate" value={10}/>
                    </div>
                    <div className="stat-container">
                        <div className="title-row row">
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
                        <div className="title-row row">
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
        </Card>
    );
}

const BorderLinearProgress = withStyles((theme) => ({
    root: {
        height: 6,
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