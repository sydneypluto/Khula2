import {IFarmInputInvoice, IFarmInputOrder, IFarmInputProduct} from "constants/interfaces";
import Accordion from "@material-ui/core/Accordion";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import Typography from "@material-ui/core/Typography";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import React, {useState} from "react";
import Autocomplete from '@material-ui/lab/Autocomplete';
import {Box, Button, TextField} from "@material-ui/core";
import EditIcon from "@material-ui/icons/Edit";
import CloseIcon from "@material-ui/icons/Close";
import SaveIcon from "@material-ui/icons/Save";
import TableContainer from "@material-ui/core/TableContainer";
import Table from "@material-ui/core/Table";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import TableCell from "@material-ui/core/TableCell";
import TableBody from "@material-ui/core/TableBody";
import {_NumberWithSpaces} from "constants/index";

export function OrderProductInfo(props: {
    invoice: IFarmInputInvoice,
    allInputProducts: IFarmInputProduct[],
    onOrderUpdate: (updatedOrders: IFarmInputOrder[]) => any
}) {

    function handleOrderSubmit(orders: IFarmInputOrder[]){

        const prevOrders: { [id: number]: IFarmInputOrder } = {};
        props.invoice.orders.forEach(order => prevOrders[order.id] = order);
        const currOrders: { [id: number]: IFarmInputOrder } = {};
        orders.forEach(order => currOrders[order.id] = order);

        const updatedOrders: IFarmInputOrder[] = orders.filter((order) =>
            prevOrders[order.id].quantity !== currOrders[order.id].quantity ||
            prevOrders[order.id].product.id !== currOrders[order.id].product.id
        )
        if (updatedOrders) props.onOrderUpdate(updatedOrders);
    }

    return (
        <div className="order-products-container">
            <Accordion elevation={0}>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon/>}
                    aria-controls="panel1a-content"
                    id="panel1a-header"
                >
                    <Typography className="heading">Product Information</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <OrderProductsTable
                        invoice={props.invoice}
                        allInputProducts={props.allInputProducts}
                        onSubmit={orders => handleOrderSubmit(orders)}
                    />
                </AccordionDetails>
            </Accordion>
        </div>
    );
}

function OrderProductsTable(props: {
    invoice: IFarmInputInvoice,
    allInputProducts: IFarmInputProduct[],
    onSubmit: (orders: IFarmInputOrder[]) => any,
}) {
    const [isEditing, setIsEditing] = useState(false);
    const [orders, setOrders] = useState(props.invoice.orders.map(order => ({...order})));

    function total() {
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

    function updateProduct(orderIndex: number, product: IFarmInputProduct) {
        const updatedOrders = cloneOrders();
        updatedOrders[orderIndex].product = product
        updatedOrders[orderIndex].price = product.price
        setOrders(updatedOrders)
    }

    function cancel() {
        setOrders(props.invoice.orders);
        setIsEditing(false);
    }

    function submit() {
        props.onSubmit(orders);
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
                        startIcon={<EditIcon/>}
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
                            startIcon={<CloseIcon/>}
                            onClick={() => cancel()}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="primary-button"
                            size="small"
                            startIcon={<SaveIcon/>}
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
                            <TableRow className="order-product-row" key={order.id}>
                                <TableCell className="order-product-name">
                                    {isEditing ?
                                        <Autocomplete
                                            id="inputs"
                                            disableClearable
                                            options={props.allInputProducts}
                                            getOptionLabel={(product: IFarmInputProduct) => product.name}
                                            size="small"
                                            // style={{ width: 300 }}
                                            value={order.product}
                                            onChange={(event, value) => updateProduct(index, value)}
                                            renderInput={(params) => <TextField {...params} size="small" variant="outlined" />}
                                        /> :
                                        order.product.name
                                    }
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
                                            InputProps={{inputProps: {min: 0}}}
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
