import React from 'react';

const NotificationCounter = (props: {
  counter: number;
  chocolateBackground?: boolean;
}) => {
  const {counter, chocolateBackground} = props;

  return (
    <div className="bell-parent">
      <div
        className={`number-background ${
          chocolateBackground ? 'chocolate-background' : ''
        }`}
      >
        <span className="notification-number">{counter}</span>
      </div>
      <span className="bell icon-alarm"></span>
    </div>
  );
};

export default NotificationCounter;
