import React from 'react';
import {IRouteScreenProps} from 'constants/interfaces';
import moment from 'moment';
import {createRow, OrderRow, OrdersTable} from "screens/Dashboard/Orders/OrdersTable";

export default class Orders extends React.Component<IRouteScreenProps>{

    demoRows: OrderRow[] = [
        createRow(1000, moment().subtract(10, 'months').toDate(), "Janine Williamse", 15, 5000, "Not Paid", "Deliver", "Accepted"),
        createRow(1001, moment().subtract(9, 'months').toDate(), "Nuutbengin Aartappels", 1, 50000, "Voucher", "Deliver", "Transporting to depot"),
        createRow(1002, moment().subtract(7, 'months').toDate(), "Moilwa Farms", 12, 27000, "Cash", "Pickup", "Pending depot collection"),
        createRow(1003, moment().subtract(5, 'months').toDate(), "Bombanani Farms", 14, 15000, "Voucher", "Deliver", "Delivering"),
        createRow(1004, moment().subtract(1, 'months').toDate(), "Giannis Farms", 2, 1500, "Cash", "Pickup", "Completed"),
    ]

    render() {
        return (
            <div className="orders-container page-container roboto">
                <div className="orders-title">Depot Orders</div>
                <div className="orders-section">
                    <OrdersTable rows={this.demoRows}/>
                </div>
            </div>
        )
    }
}

