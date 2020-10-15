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
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Select
} from "@material-ui/core";
import {updateInputOrderStatus} from "constants/Api";

export function OrdersTable(props: {
    invoices: IFarmInputInvoice[],
    onInvoiceSelect: (invoice: IFarmInputInvoice) => any
    onInvoiceChat: (invoice: IFarmInputInvoice) => any
}) {

    function formatDate(date: Date): string {
        return moment(date).format("YYYY-MM-DD");
    }

    function formatAmount(amount: number): string {
        return _NumberWithSpaces(amount);
    }

    return (
        <TableContainer component={Paper}>
            <Table className="orders-table" aria-label="orders table" size="small">
                <TableHead>
                    <TableRow>
                        <TableCell>Order</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Farmer</TableCell>
                        <TableCell>Order Status</TableCell>
                        <TableCell align="right">Inputs</TableCell>
                        <TableCell align="right">Total&nbsp;(R)</TableCell>
                        <TableCell align="right"/>{/* icons*/}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {props.invoices.map((invoice) => (
                        <TableRow className="order-row" key={invoice.id} >
                            <TableCell component="th" scope="row" onClick={() => props.onInvoiceSelect(invoice)}>
                                {invoice.invoiceNumber}
                            </TableCell>
                            <TableCell onClick={() => props.onInvoiceSelect(invoice)}>
                                {formatDate(new Date(parseInt(invoice.insertedDate)))}
                            </TableCell>
                            <TableCell onClick={() => props.onInvoiceSelect(invoice)}>
                                <div className="farmer-col">
                                    <img src={invoice.farmer.image} alt={invoice.farmer.name + " " + invoice.farmer.surname} />
                                    {invoice.farmer.name + " " + invoice.farmer.surname}
                                </div>
                            </TableCell>
                            <TableCell>
                                <OrderStatusSelect key={invoice.id} invoice={invoice}/>
                            </TableCell>
                            <TableCell align="right" onClick={() => props.onInvoiceSelect(invoice)}>
                                {invoice.orders.length}
                            </TableCell>
                            <TableCell align="right" onClick={() => props.onInvoiceSelect(invoice)}>
                                {formatAmount(invoice.total)}
                            </TableCell>
                            <TableCell align="right" >
                                {/*<IconButton aria-label="open" size="small" onClick={() => props.onInvoiceSelect(invoice)}>*/}
                                {/*    <LaunchIcon fontSize="inherit"/>*/}
                                {/*</IconButton>*/}
                                <IconButton aria-label="open" size="small" onClick={() => props.onInvoiceChat(invoice)}>
                                    <ChatBubbleOutlineIcon fontSize="inherit"/>
                                </IconButton>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

function OrderStatusSelect(props: {invoice: IFarmInputInvoice}) {

    const orderStatuses = props.invoice.orderStatus
    const firstStatus = orderStatuses.find(item => item.index === 0) || props.invoice.orderStatus[0];
    const currStatus = orderStatuses.find(item => item.status === "IN_PROGRESS") || props.invoice.orderStatus[0];
    const [orderStatus, setOrderStatus] = React.useState(currStatus ? currStatus : firstStatus);
    const [tempOrderStatus, setTempOrderStatus] = React.useState(orderStatus);
    const [open, setOpen] = React.useState(false);

    const handleChange = (event: { target: { value: any; }; }) => {
        const selectedStatusIndex = parseInt(event.target.value);
        const selectedStatus = orderStatuses.find(status => status.index === selectedStatusIndex);
        setTempOrderStatus(selectedStatus || orderStatus);
        setOpen(true)
    };

    const handleAccept = async () => {
        // noinspection UnnecessaryLocalVariableJS
        const currStatus = orderStatus;
        try {
            await updateInputOrderStatus(props.invoice.id, tempOrderStatus.index);
            setOrderStatus(tempOrderStatus);
            setOpen(false);
        } catch (error) {
            alert("Error updating order status");
            console.error("Error updating order status: ", error);
            setOrderStatus(currStatus);
            setOpen(false);
        }
    };

    const handleCancel = () => {
        setOpen(false);
    };

    return (
        <div>
            <Select
                native
                value={orderStatus.index}
                onChange={handleChange}
            >
                {orderStatuses.map(status =>
                    <option key={status.index} value={status.index}>{status.description}</option>
                )}
            </Select>
            <Dialog className="order-confirmation-dialog" disableEscapeKeyDown open={open} onClose={handleCancel}>
                <DialogTitle className="heading">{props.invoice.invoiceNumber} - Update order status</DialogTitle>
                <DialogContent className="body">
                    Are you sure you want to update the order status?
                </DialogContent>
                <DialogActions>
                    <Button className="cancel-button" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button className="accept-button" onClick={handleAccept}>
                        Update
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
}