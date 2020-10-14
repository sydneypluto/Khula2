import React from 'react'
import {IFarmInputInvoice, IFarmInputOrder, IOrderReplacement, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import {Divider} from '@material-ui/core';
import OrderChat, {Message} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderChat";
import {OrderSummary} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderSummary";
import {OrderProductInfo} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderProductInfo";
import {getOrderMessages, sendReplacementOrderMessage, sendTextOrderMessage} from "constants/Api";
import {Loader} from "components/index";
import {_NumberWithSpaces} from "constants/index";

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
        this.setState({isLoadingMessages: true}, () => {
            getOrderMessages(this.props.invoice.id)
                .then(messages => {
                    //todo remove this hack mapping
                    const mappedMessages: Message[] = messages.map(message => ({
                        isMe: message.senderType !== "FARMER",
                        text: message.textData ?
                            message.textData.message :
                            `Replace ${message.productData?.previousQuantity} x ${message.productData?.previousProduct.name} @ R${_NumberWithSpaces(message.productData?.previousPrice)} \nwith ${message.productData?.quantity} x ${message.productData?.replacementProduct.name} @ R${_NumberWithSpaces(message.productData?.price)}`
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

        const invoice = this.props.invoice;

        const mapToOrderReplacement: (order: IFarmInputOrder) => IOrderReplacement = (order) => {
            //todo prev order should come from replacement component
            const prevOrder = invoice.orders.find((item => item.id === order.id));
            if (!prevOrder) throw new Error("unable to send replace order request: " + order);
            return {
                invoiceId: invoice.id,
                orderId: order.id,
                quantity: order.quantity,
                price: order.product.price,
                replacementProductStockCode: order.product.stockCode,
            }
        }

        const promises = orders
            .map(order => mapToOrderReplacement(order))
            .map(orderReplacement => sendReplacementOrderMessage(orderReplacement));

        Promise.all(promises)
            .catch(error => {
                alert("Error updating order");
                console.error(error);
            })
            .then(() => {
                this.loadMessages()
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