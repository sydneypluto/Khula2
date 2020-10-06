import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import {IconButton, List, ListItem, ListItemSecondaryAction, ListItemText} from "@material-ui/core";
import {Link} from "react-router-dom";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";
import React from "react";

export function OrderCountCard() {

    return (
        <Card className="order-count-card">
            <CardContent>
                <List dense>
                    <Link to="/orders" className="list-item">
                        <ListItem button>
                            <ListItemText primary="13 orders to fulfil"/>
                            <ListItemSecondaryAction>
                                <IconButton edge="end" aria-label="delete">
                                    <ChevronRightIcon/>
                                </IconButton>
                            </ListItemSecondaryAction>
                        </ListItem>
                    </Link>
                    <Link to="/orders" className="list-item">
                        <ListItem button>
                            <ListItemText primary="5 paid orders"/>
                            <ListItemSecondaryAction>
                                <IconButton edge="end" aria-label="delete">
                                    <ChevronRightIcon/>
                                </IconButton>
                            </ListItemSecondaryAction>
                        </ListItem>
                    </Link>
                    <Link to="/orders" className="list-item">
                        <ListItem button>
                            <ListItemText primary="5 unpaid orders"/>
                            <ListItemSecondaryAction>
                                <IconButton edge="end" aria-label="delete">
                                    <ChevronRightIcon/>
                                </IconButton>
                            </ListItemSecondaryAction>
                        </ListItem>
                    </Link>
                </List>
            </CardContent>
        </Card>
    );
}