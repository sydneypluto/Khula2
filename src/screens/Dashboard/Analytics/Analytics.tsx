import React from 'react';
import {IRouteScreenProps} from 'constants/interfaces';

export default class Analytics extends React.Component<IRouteScreenProps> {
  render() {
    return (
      <div className="analytics-container page-container roboto">
        <div className="analytics-title">Analytics</div>
      </div>
    );
  }
}
