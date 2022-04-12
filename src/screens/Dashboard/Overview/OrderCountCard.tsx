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

export function OrderCountCard(props: {
  numToFulfil: number;
  numPaid: number;
  numUnpaid: number;
}) {
  const {numPaid, numToFulfil, numUnpaid} = props;
  return (
    <Card className="order-count-card" variant="outlined">
      <CardContent>
        <List dense>
          <StatLine
            link={'/orders?paid=1'}
            title={numToFulfil + ' orders to fulfil'}
          />
          <StatLine link={'/orders?paid=1'} title={numPaid + ' paid orders'} />
          <StatLine
            link={'/orders?paid=0'}
            title={numUnpaid + ' unpaid orders'}
          />
        </List>
      </CardContent>
    </Card>
  );
}

export function QuoteCountCard(props: {
  numPending: number;
  numRejected: number;
  numAccepted: number;
}) {
  const {numPending, numRejected, numAccepted} = props;
  return (
    <Card className="order-count-card" variant="outlined">
      <CardContent>
        <List dense>
          <StatLine
            link={'/quotes?state=PENDING'}
            title={numPending + ' quotes pending'}
          />
          <StatLine
            link={'/quotes?state=REJECTED'}
            title={numRejected + ' rejected quotes'}
          />
          <StatLine
            link={'/quotes?state=ACCEPTED'}
            title={numAccepted + ' accepted quotes'}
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
