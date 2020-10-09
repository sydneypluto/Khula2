import React from 'react'
import {IFarmInputInvoice, IFarmInputOrder, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import {Divider} from '@material-ui/core';
import OrderChat, {Message} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderChat";
import {OrderSummary} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderSummary";
import {OrderProductInfo} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderProductInfo";
import {getOrderMessages, sendTextOrderMessage} from "constants/Api";
import {Loader} from "components/index";

type OrderDetailProps = {
    user: ISupplierUserProfile,
    invoice: IFarmInputInvoice
}

class OrderDetail extends React.Component<OrderDetailProps> {

    state: {
        isEditingProducts: boolean,
        isLoadingMessages: boolean,
        messages: Message[],
    } = {
        isEditingProducts: false,
        isLoadingMessages: true,
        messages: []
    }

    componentDidMount() {
        this.loadMessages()
    }

    loadMessages(){
        this.setState({isLoadingChat: true}, () => {
            getOrderMessages(this.props.invoice.id)
                .then(messages => {
                    //todo remove this hack mapping
                    const mappedMessages: Message[] = messages.map(message => ({
                        isMe: message.senderType !== "FARMER",
                        text: message.textData ? message.textData.message : `Replace ${message.productData?.previousProduct.name} with ${message.productData?.replacementProduct.name}`
                    }))
                    return mappedMessages;
                })
                .then(messages => {
                    this.setState({isLoadingMessages: false, messages});
                })
                .catch(error => {
                    alert("Error loading messages for invoice");
                    console.error(error);
                    this.setState({isLoadingMessages: false, messages: []});
                })
        })
    }

    handleProductUpdates(orders: IFarmInputOrder[]){
        orders.forEach(order => {
            this.addMessage({isMe: true, text: `Update ${order.product.name} qty to ${order.quantity}`})
        })
    }

    handleMessageSend(message: Message){
        sendTextOrderMessage(this.props.invoice.id, message.text)
            .then(response => {
                if (response.success) this.loadMessages()
                else throw new Error(response.message)
            })
            .catch(error => {
                alert("Error loading messages for invoice");
                console.error(error);
                this.setState({isLoadingMessages: false, messages: []});
            })
    }

    addMessage(message: Message){
        const messages = this.state.messages
        messages.push(message)
        this.setState({ messages })
    }

    render() {

        const invoice = this.props.invoice
        const {messages, isLoadingMessages} = this.state

        return (
            <div className="order-chat-container roboto">
                <div className="header">Order</div>
                <div className="sub-header">{invoice.invoiceNumber}</div>
                <Divider variant="middle" />
                <OrderSummary invoice={invoice}/>
                <Divider variant="middle" />
                <OrderProductInfo invoice={invoice} onOrderUpdate={updatedOrders => this.handleProductUpdates(updatedOrders)}/>
                {isLoadingMessages ? <div className="p-8"><Loader/></div> :
                    <OrderChat messages={messages} onMessageSend={(message) => this.handleMessageSend(message)}/>
                }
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