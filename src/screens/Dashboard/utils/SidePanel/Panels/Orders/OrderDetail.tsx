import React from 'react'
import {
    IFarmInputInvoice,
    IFarmInputOrder,
    IFarmInputProduct,
    ISupplierUserProfile
} from "constants/interfaces";
import {connect} from "react-redux";
import {Divider} from '@material-ui/core';
import OrderChat, {Message} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderChat";
import {OrderSummary} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderSummary";
import {OrderProductInfo} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderProductInfo";
import {getInputProducts, getOrderMessages, sendReplacementOrderMessage, sendTextOrderMessage} from "constants/Api";
import {Loader} from "components/index";
import {_NumberWithSpaces} from "constants/index";

type OrderDetailProps = {
    user: ISupplierUserProfile,
    invoice: IFarmInputInvoice
}

class OrderDetail extends React.Component<OrderDetailProps> {

    state: {
        isEditingProducts: boolean,
        isLoading: boolean,
        messages: Message[]
        allInputProducts: IFarmInputProduct[]
        isLoadingMessages: boolean
    } = {
        isEditingProducts: false,
        isLoading: true,
        messages: [],
        allInputProducts: [],
        isLoadingMessages: false,
    }

    componentDidMount() {
        this.setState({isLoading: true}, () => {
            Promise.all([this.loadAndMapMessages(), getInputProducts()])
                .then(([messages, allInputProducts]) => {
                    this.setState({isLoading: false, messages, allInputProducts});
                })
                .catch(error => {
                    alert("Error loading order details");
                    console.error(error);
                    this.setState({isLoading: false, messages: [], allInputProducts: []});
                })
        });
    }

    loadAndMapMessages(): Promise<Message[]>{
        return getOrderMessages(this.props.invoice.id)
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
    }

    refreshMessages(){
        this.setState({isLoadingMessages: true}, () => {
            this.loadAndMapMessages()
                .then(messages => {
                    this.setState({isLoadingMessages: false, messages});
                })
                .catch(error => {
                    alert("Error refreshing order details");
                    console.error(error);
                    this.setState({isLoadingMessages: false, messages: []});
                })
        });
    }

    handleOrderUpdates(updatedOrders: IFarmInputOrder[]){

        const promises = updatedOrders.map(order => ({
            invoiceId: this.props.invoice.id,
            orderId: order.id,
            quantity: order.quantity,
            price: order.price,
            replacementProductStockCode: order.product.stockCode,
        })).map(orderReplacement => sendReplacementOrderMessage(orderReplacement));

        Promise.all(promises)
            .then(() => this.refreshMessages())
            .catch(error => {
                alert("Error updating order");
                console.error(error);
            })
    }

    handleMessageSend(message: Message){
        sendTextOrderMessage(this.props.invoice.id, message.text)
            .then(response => {
                if (response.success) this.refreshMessages()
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
        const {isLoading, messages, allInputProducts, isLoadingMessages} = this.state

        return (
            isLoading ? <div className="p-8"><Loader/></div> :
                <div className="order-chat-container roboto">
                    <div className="header">Order</div>
                    <div className="sub-header">{invoice.invoiceNumber}</div>
                    <Divider variant="middle" />
                    <OrderSummary invoice={invoice}/>
                    <Divider variant="middle" />
                    <OrderProductInfo invoice={invoice} allInputProducts={allInputProducts} onOrderUpdate={updatedOrders => this.handleOrderUpdates(updatedOrders)}/>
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