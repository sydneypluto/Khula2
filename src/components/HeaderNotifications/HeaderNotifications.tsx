import React, {useEffect, useState} from 'react';
import NotificationLineItem from './components/NotificationLineItem';
import {
  Badge,
  Box,
  Divider,
  IconButton,
  List,
  ListSubheader,
  Popover,
  Typography,
} from '@material-ui/core';
import NotificationsIcon from '@material-ui/icons/Notifications';
import {useNewNotificationsListener} from 'components/HeaderNotifications/NewNotificationsListener';
import {INotification} from 'constants/interfaces';
import {reduxUpdateNotification} from 'appredux/actions';
import {useSelector} from 'react-redux';

export function HeaderNotifications() {
  useNewNotificationsListener();
  const notifications = useSelector(
    // @ts-ignore
    (state) => state.notifications.notifications,
  );

  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
    null,
  );
  const [numUnread, setNumUnread] = useState(0);

  useEffect(() => {
    const numUnreadNotifications = notifications.filter(
      (notification: INotification) => !notification.isRead,
    ).length;
    setNumUnread(numUnreadNotifications);
  }, [notifications]);

  // todo browser notification
  // todo sound alert?
  //     BrowserNotificationService.addCount(1);
  //     BrowserNotificationService.subtractCount(numUnreadNotificationos);

  const handleOpenMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = (notification: INotification) => {
    handleCloseMenu();
    handleNotificationRead(notification);
    // todo BrowserNotificationService;
  };

  const handleNotificationRead = (readNotification: INotification) => {
    reduxUpdateNotification({...readNotification, isRead: true});
  };

  const isMenuOpen = Boolean(anchorEl);

  return (
    <div className={'header-notifications'}>
      <IconButton onClick={handleOpenMenu} title={'Notifications'}>
        <Badge badgeContent={numUnread} invisible={numUnread < 1} color="error">
          <NotificationsIcon fontSize={'small'} />
        </Badge>
      </IconButton>
      <Popover
        open={isMenuOpen}
        anchorEl={anchorEl}
        onClose={handleCloseMenu}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
      >
        {!notifications?.length && (
          <Box padding={2}>
            <Typography variant={'body2'}>No new notifications</Typography>
          </Box>
        )}
        {!!notifications?.length && (
          <List dense className={'notifications-list'}>
            <ListSubheader>{`Notifications`}</ListSubheader>
            <Divider />
            {notifications.map((notification: INotification) => (
              <>
                <NotificationLineItem
                  key={notification.id}
                  notification={notification}
                  onClick={() => handleNotificationClick(notification)}
                />
                <Divider />
              </>
            ))}
          </List>
        )}
      </Popover>
    </div>
  );
}
