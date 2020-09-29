import React from 'react';
import { IRouteScreenProps } from 'constants/interfaces';

export default class Orders extends React.Component<IRouteScreenProps>{

    render() {
        return (
            <div className="orders-container page-container roboto">
                <div className="orders-title">Depot Orders</div>
                <div className="orders-section">
                    <div>table goes here</div>
                </div>
            </div>
        )
    }
}
