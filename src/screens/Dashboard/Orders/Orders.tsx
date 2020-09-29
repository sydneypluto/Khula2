import React from 'react';
import { IRouteScreenProps } from 'constants/interfaces';
import { makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Paper from '@material-ui/core/Paper';
import moment from 'moment';
import {_NumberWithSpaces} from "constants/index";

export default class Orders extends React.Component<IRouteScreenProps>{

    createRow(orderNumber: number,
              date: Date,
              farmerName: string,
              productCount: number,
              total: number,
              paymentMethod: PaymentMethod,
              deliveryMethod: DeliveryMethod,
              orderStatus: OrderStatus,
              ): OrderRow{
        return {
            key: orderNumber.toString(),
            orderNumber, date, farmerName, productCount, total,
            paymentMethod, deliveryMethod, orderStatus
        };
    }

    demoRows: OrderRow[] = [
        this.createRow(1000, moment().subtract(10, 'months').toDate(), "Janine Williamse", 15, 5000, "Not Paid", "Deliver", "Accepted"),
        this.createRow(1001, moment().subtract(9, 'months').toDate(), "Nuutbengin Aartappels", 1, 50000, "Voucher", "Deliver", "Transporting to depot"),
        this.createRow(1002, moment().subtract(7, 'months').toDate(), "Moilwa Farms", 12, 27000, "Cash", "Pickup", "Pending depot collection"),
        this.createRow(1003, moment().subtract(5, 'months').toDate(), "Bombanani Farms", 14, 15000, "Voucher", "Deliver", "Delivering"),
        this.createRow(1004, moment().subtract(1, 'months').toDate(), "Giannis Farms", 2, 1500, "Cash", "Pickup", "Completed"),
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

type PaymentMethod = "Not Paid" | "Voucher" | "Cash" | "Account";
type DeliveryMethod = "Deliver" | "Pickup";
type OrderStatus = "Accepted" | "Transporting to depot" | "Pending depot collection" | "Delivering" | "Completed"

type OrderRow = {
    key: string
    orderNumber: number
    date: Date
    farmerName: string
    productCount: number
    total: number
    paymentMethod: PaymentMethod
    deliveryMethod: DeliveryMethod
    orderStatus: OrderStatus
}

export function OrdersTable(props: {rows: OrderRow[]}) {

    const useStyles = makeStyles({
        table: {
            minWidth: 650,
        },
    });
    const classes = useStyles();

    function formatDate(date: Date){
        return moment(date).format("YYYY-MM-DD");
    }

    function formatAmount(amount: number) {
        return "R " + _NumberWithSpaces(amount);
    }

    return (
        <TableContainer component={Paper}>
            <Table className={classes.table} aria-label="a dense table">
                <TableHead>
                    <TableRow>
                        <TableCell align="right">Order</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Farmer</TableCell>
                        <TableCell align="right">Inputs</TableCell>
                        <TableCell align="right">Total&nbsp;(R)</TableCell>
                        <TableCell>Payment Method</TableCell>
                        <TableCell>Delivery Method</TableCell>
                        <TableCell>Order Status</TableCell>
                        <TableCell align="right">Chat</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {props.rows.map((row) => (
                        <TableRow key={row.key}>
                            <TableCell align="right" component="th" scope="row">{row.orderNumber}</TableCell>
                            <TableCell>{formatDate(row.date)}</TableCell>
                            <TableCell>{row.farmerName}</TableCell>
                            <TableCell align="right">{row.productCount}</TableCell>
                            <TableCell align="right">{formatAmount(row.total)}</TableCell>
                            <TableCell>{row.paymentMethod}</TableCell>
                            <TableCell>{row.deliveryMethod}</TableCell>
                            <TableCell>{row.orderStatus}</TableCell>
                            <TableCell align="right">chat</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}
