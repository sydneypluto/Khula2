import React from 'react'
import {IFarmInputInvoice, IFarmInputOrder, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import {Divider} from '@material-ui/core';
import OrderChat, {Message} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderChat";
import {OrderSummary} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderSummary";
import {OrderProductInfo} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderProductInfo";
import {getOrderMessages} from "constants/Api";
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
        this.setState({isLoadingChat: true},  () => {
            //todo remove hardcoded invoice id
            getOrderMessages(54)
                .then(messages => {
                    //todo remove this hack mapping
                    const mappedMessages: Message[] = messages.map(message => ({
                        isMe: message.senderType !== "FARMER",
                        text: message.textData ? message.textData.message : `Replace ${message.productData?.previousProduct.name} with ${message.productData?.replacementProduct.name}`
                    }))
                    this.setState({isLoadingMessages: false, messages: mappedMessages});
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
                    <OrderChat messages={messages} onMessageSend={(message) => this.addMessage(message)}/>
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