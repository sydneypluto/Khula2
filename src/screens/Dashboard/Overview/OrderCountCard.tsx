import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import {
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
} from '@material-ui/core';
import {Link} from 'react-router-dom';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import React from 'react';
import {ISupplierUserProfileStats} from 'constants/interfaces';

export function OrderCountCard(statistics: ISupplierUserProfileStats) {
  return (
    <Card className="order-count-card">
      <CardContent>
        <List dense>
          <Link to="/orders" className="list-item">
            <ListItem button>
              <ListItemText
                primary={statistics.ordersToFulfil + ' orders to fulfil'}
              />
              <ListItemSecondaryAction>
                <IconButton edge="end">
                  <ChevronRightIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          </Link>
          <Link to="/orders?paid=1" className="list-item">
            <ListItem button>
              <ListItemText primary={statistics.paidOrders + ' paid orders'} />
              <ListItemSecondaryAction>
                <IconButton edge="end">
                  <ChevronRightIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          </Link>
          <Link to="/orders?paid=0" className="list-item">
            <ListItem button>
              <ListItemText
                primary={statistics.unpaidOrders + ' unpaid orders'}
              />
              <ListItemSecondaryAction>
                <IconButton edge="end">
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
