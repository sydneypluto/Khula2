import React from 'react';
import {Link} from 'react-router-dom';
export type INotificationItem = {
  heading: string;
  body: string;
  path?: string;
  onClick?: () => any;
};

/**
 * Notification item for header notifications
 */
class NotificationItem extends React.Component<INotificationItem> {
  render() {
    const {heading, body, path = '#', onClick} = this.props;
    return (
      <Link
        to={path}
        onClick={() => (onClick ? onClick() : null)}
        className="notification-item-container pointer f-12 row-center mb-1"
      >
        <div className="col flex-1">
          <span className="green">{heading}</span>
          <div>{body}</div>
        </div>
        <span className="far-chevron-right " />
      </Link>
    );
  }
}

export default NotificationItem;
