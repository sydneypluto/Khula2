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
import {IFarmInputInvoice} from "constants/interfaces";

export function OrdersTable(props: {
    invoices: IFarmInputInvoice[],
    onInvoiceSelect: (invoice: IFarmInputInvoice) => any
    onInvoiceChat: (invoice: IFarmInputInvoice) => any
}) {
    const useStyles = makeStyles({
        table: {
            minWidth: 650,
        },
    });
    const classes = useStyles();

    function formatDate(date: Date): string {
        return moment(date).format("YYYY-MM-DD");
    }

    function formatAmount(amount: number): string {
        return "R " + _NumberWithSpaces(amount);
    }

    function formatOrderStatus(invoice: IFarmInputInvoice): string {
        let currStep = invoice.orderStatus.find(s => s.status === "IN_PROGRESS");
        currStep = currStep ? currStep : invoice.orderStatus[0];
        return currStep.description;
    }

    return (
        <TableContainer component={Paper}>
            <Table className={classes.table} aria-label="orders table">
                <TableHead>
                    <TableRow>
                        <TableCell>Order</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Farmer</TableCell>
                        <TableCell align="right">Inputs</TableCell>
                        <TableCell align="right">Total&nbsp;(R)</TableCell>
                        <TableCell>Order Status</TableCell>
                        <TableCell align="right"/>
                        <TableCell align="right"/>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {props.invoices.map((invoice) => (
                        <TableRow className="order-row" key={invoice.id}>
                            <TableCell component="th" scope="row">{invoice.invoiceNumber}</TableCell>
                            <TableCell>{formatDate(new Date(parseInt(invoice.insertedDate)))}</TableCell>
                            <TableCell>{invoice.farmer.name + " " + invoice.farmer.surname}</TableCell>
                            <TableCell align="right">{invoice.orders.length}</TableCell>
                            <TableCell align="right">{formatAmount(invoice.total)}</TableCell>
                            <TableCell>{formatOrderStatus(invoice)}</TableCell>
                            <TableCell align="right" onClick={() => props.onInvoiceSelect(invoice)}>
                                detail
                            </TableCell>
                            <TableCell align="right" onClick={() => props.onInvoiceChat(invoice)}>
                                chat
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}