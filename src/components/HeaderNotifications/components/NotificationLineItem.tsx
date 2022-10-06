import React from 'react';
import {
  Box,
  IconButton,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Typography,
} from '@material-ui/core';
import {Link} from 'react-router-dom';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import {INotification} from 'constants/interfaces';
import moment from 'moment';

export default function NotificationLineItem(props: {
  notification: INotification;
  onClick: VoidFunction;
}) {
  const {notification, onClick} = props;
  const {heading, body, link = '#'} = notification;
  return (
    <Link to={link} className={`notification-line-item`}>
      <ListItem
        className={notification.isRead ? 'read' : 'unread'}
        button
        onClick={onClick}
      >
        <ListItemText
          primary={<Typography variant={'body2'}>{heading}</Typography>}
          secondary={
            <Typography variant={'caption'} color={'textSecondary'}>
              {moment(notification.date).format('H:mm')} - {body}
            </Typography>
          }
        />
        <Box ml={2} />
        <ListItemSecondaryAction>
          <IconButton edge="end">
            <ChevronRightIcon />
          </IconButton>
        </ListItemSecondaryAction>
      </ListItem>
    </Link>
  );
}
