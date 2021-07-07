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
    <Card className="order-count-card" variant="outlined">
      <CardContent>
        <List dense>
          <StatLine
            link={'/orders'}
            title={statistics.ordersToFulfil + ' orders to fulfil'}
          />
          <StatLine
            link={'/orders?paid=1'}
            title={statistics.paidOrders + ' paid orders'}
          />
          <StatLine
            link={'/orders?paid=1'}
            title={statistics.unpaidOrders + ' unpaid orders'}
          />
        </List>
      </CardContent>
    </Card>
  );
}

function StatLine(props: {link: string; title: string}) {
  return (
    <Link to={props.link} className="list-item">
      <ListItem button>
        <ListItemText primary={props.title} />
        <ListItemSecondaryAction>
          <IconButton edge="end">
            <ChevronRightIcon />
          </IconButton>
        </ListItemSecondaryAction>
      </ListItem>
    </Link>
  );
}
