import React from 'react'
import {IFarmInputInvoice, IFarmInputOrder, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import {Divider} from '@material-ui/core';
import OrderChat, {Message} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderChat";
import {OrderSummary} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderSummary";
import {OrderProductInfo} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderProductInfo";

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
                <OrderSummary invoice={invoice}/>
                <Divider variant="middle" />
                <OrderProductInfo invoice={invoice} onOrderUpdate={updatedOrders => this.handleProductUpdates(updatedOrders)}/>
                <OrderChat messages={messages} onMessageSend={(message) => this.addMessage(message)}/>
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