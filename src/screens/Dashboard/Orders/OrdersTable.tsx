import {makeStyles} from "@material-ui/core/styles";
import moment from "moment";
import {_NumberWithSpaces} from "constants/index";
import TableContainer from "@material-ui/core/TableContainer";
import Paper from "@material-ui/core/Paper";
import Table from "@material-ui/core/Table";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import TableCell from "@material-ui/core/TableCell";
import TableBody from "@material-ui/core/TableBody";
import React from "react";

export type PaymentMethod = "Not Paid" | "Voucher" | "Cash" | "Account";
export type DeliveryMethod = "Deliver" | "Pickup";
export type OrderStatus = "Accepted" | "Transporting to depot" | "Pending depot collection" | "Delivering" | "Completed"

export type OrderRow = {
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

export function createRow(orderNumber: number,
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

export function OrdersTable(props: { rows: OrderRow[], onRowClick: (row: OrderRow) => any}) {

    const useStyles = makeStyles({
        table: {
            minWidth: 650,
        },
    });
    const classes = useStyles();

    function formatDate(date: Date) {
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
                        <TableRow className="order-row" key={row.key} onClick={() => props.onRowClick(row)}>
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