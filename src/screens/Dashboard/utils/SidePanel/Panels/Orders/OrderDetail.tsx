import React, {useState} from 'react'
import {IFarmInputInvoice, IFarmInputOrder, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import Accordion from '@material-ui/core/Accordion';
import AccordionSummary from '@material-ui/core/AccordionSummary';
import AccordionDetails from '@material-ui/core/AccordionDetails';
import Typography from '@material-ui/core/Typography';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import {Box, Button, Divider, TextField} from '@material-ui/core';
import EditIcon from '@material-ui/icons/Edit';
import CloseIcon from '@material-ui/icons/Close';
import SaveIcon from '@material-ui/icons/Save';
import {_NumberWithSpaces} from "constants/index";
import TableContainer from "@material-ui/core/TableContainer";
import Table from "@material-ui/core/Table";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import TableCell from "@material-ui/core/TableCell";
import TableBody from "@material-ui/core/TableBody";
import moment from "moment";
import OrderChatComp, {Message} from "screens/Dashboard/utils/SidePanel/Panels/Orders/OrderChatComp";

type OrderDetailProps = {
    user: ISupplierUserProfile,
    invoice: IFarmInputInvoice
}

class OrderDetail extends React.Component<OrderDetailProps> {

    state: {
        isEditingProducts: boolean,
        messages: Message[],
    } = {
        isEditingProducts: false,
        messages: [
            {isMe: false, text: "I've accepted"},
            {isMe: true, text: "I've accepted"},
            {isMe: false, text: "I've accepted"},
            {isMe: true, text: "I've accepted"},
            {isMe: false, text: "I've accepted"},
            {isMe: true, text: "I've accepted"},
            {isMe: false, text: "I've accepted"},
            {isMe: false, text: "I've accepted"},
            {isMe: true, text: "I've accepted"},
            {isMe: true, text: "I've accepted"},
            {isMe: false, text: "I've accepted"},
            {isMe: true, text: "I've accepted"},
            {isMe: true, text: "I've accepted"},
        ]
    }

    componentDidMount() {}

    handleProductUpdates(orders: IFarmInputOrder[]){
        orders.forEach(order => {
            this.addMessage({isMe: true, text: `Update ${order.product.name} qty to ${order.quantity}`})
        })
    }

    addMessage(message: Message){
        const messages = this.state.messages
        messages.push(message)
        this.setState({ messages })
    }

    render() {

        const invoice = this.props.invoice
        const {messages} = this.state

        return (
            <div className="order-chat-container roboto">
                <div className="header">Order</div>
                <div className="sub-header">{invoice.invoiceNumber}</div>
                <Divider variant="middle" />
                <OrderDetailContainer invoice={invoice}/>
                <Divider variant="middle" />
                <ProductInfoContainer invoice={invoice} onOrderUpdate={updatedOrders => this.handleProductUpdates(updatedOrders)}/>
                <OrderChatComp messages={messages} onMessageSend={(message) => this.addMessage(message)}/>
            </div>
        )
    }
}

function mapStateToProps(state: any) {
    return ({
        user: state.user,
    });
}

export default connect(mapStateToProps)(OrderDetail)

function OrderDetailContainer(props: {invoice: IFarmInputInvoice}) {

    function formatDate(date: Date): string {
        return moment(date).format("YYYY-MM-DD");
    }

    return (
        <div className="order-detail-container">
            <Accordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1a-content"
                    id="panel1a-header"
                >
                    <Typography className="heading">Details</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Box className="order-detail-inner-container">
                        <Box className="date-container">
                            Date: {formatDate(new Date(parseInt(props.invoice.insertedDate)))}
                        </Box>
                        <Box className="farmers-container">
                            Farmer: {props.invoice.farmer.name + " " + props.invoice.farmer.surname}
                        </Box>
                    </Box>
                </AccordionDetails>
            </Accordion>
        </div>
    );
}

function ProductInfoContainer(props: {invoice: IFarmInputInvoice, onOrderUpdate: (orders: IFarmInputOrder[]) => any}) {

    function updatedOrders(orders: IFarmInputOrder[]) {
        const originalOrders = props.invoice.orders;
        //todo fix this hack
        const updatedOrders = orders.filter((order, index) => originalOrders[index].quantity !== order.quantity);
        props.onOrderUpdate(updatedOrders)
        console.log("updated orders", updatedOrders)
    }

    return (
        <div className="order-products-container">
            <Accordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1a-content"
                    id="panel1a-header"
                >
                    <Typography className="heading">Product Information</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <OrderProductsTable invoice={props.invoice} onOrderChange={orders => updatedOrders(orders)}/>
                </AccordionDetails>
            </Accordion>
        </div>
    );
}

export function OrderProductsTable(props: {
    invoice: IFarmInputInvoice,
    onOrderChange: (orders: IFarmInputOrder[]) => any,
}) {
    const [isEditing, setIsEditing] = useState(false);
    const [orders, setOrders] = useState(props.invoice.orders.map(order => ({...order})));

    function total(){
        const sumReducer = (sum: number, order: IFarmInputOrder) => sum + order.price * order.quantity;
        return orders.reduce(sumReducer, 0)
    }

    function cloneOrders() {
        const ordersClone = orders.map(order => ({...order}))
        ordersClone.forEach(order => order.product = ({...order.product}));
        return ordersClone;
    }

    function updateQty(orderIndex: number, qty: number) {
        const updatedOrders = cloneOrders();
        updatedOrders[orderIndex].quantity = qty
        setOrders(updatedOrders)
    }

    function cancel() {
        setOrders(props.invoice.orders);
        setIsEditing(false);
    }

    function submit(){
        props.onOrderChange(orders);
        setIsEditing(false);
    }

    return (
        <div className="order-products-table-container">
            <Box className="button-row">
                {!isEditing ?
                    <Button
                        className="primary-button"
                        size="small"
                        color="primary"
                        startIcon={<EditIcon />}
                        onClick={() => setIsEditing(true)}
                    >
                        Edit
                    </Button>
                    :
                    <div>
                        <Button
                            style={{marginRight: "0.5rem"}}
                            size="small"
                            color="secondary"
                            startIcon={<CloseIcon />}
                            onClick={() => cancel()}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="primary-button"
                            size="small"
                            startIcon={<SaveIcon />}
                            onClick={() => submit()}
                        >
                            Save
                        </Button>
                    </div>
                }
            </Box>
            <TableContainer className="order-products-table">
                <Table className="order-products-table" aria-label="order products table" size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Product</TableCell>
                            <TableCell align="right">Unit&nbsp;Price&nbsp;(R)</TableCell>
                            <TableCell align="right">Qty</TableCell>
                            <TableCell align="right">Total&nbsp;(R)</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {orders.map((order: IFarmInputOrder, index: number) => (
                            <TableRow className="order-product-row" key={order.id} >
                                <TableCell className="order-product-name">
                                    {order.product.name}
                                </TableCell>
                                <TableCell align="right">
                                    {_NumberWithSpaces(order.price)}
                                </TableCell>
                                <TableCell className="order-product-qty" align="right">
                                    {isEditing ?
                                        <TextField
                                            size="small"
                                            defaultValue={order.quantity}
                                            type="number"
                                            InputProps={{ inputProps: { min: 0} }}
                                            variant="outlined"
                                            onChange={event => updateQty(index, parseInt(event.target.value))}
                                        /> :
                                        order.quantity
                                    }
                                </TableCell>
                                <TableCell align="right">
                                    {_NumberWithSpaces(order.price * order.quantity)}
                                </TableCell>
                            </TableRow>
                        ))}
                        <TableRow>
                            <TableCell/>
                            <TableCell/>
                            <TableCell colSpan={2} className="total" align="right">
                                {_NumberWithSpaces(total())}
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </TableContainer>
        </div>
    );
}
