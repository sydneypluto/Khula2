import React from 'react'
import {
    IFarmInputInvoice,
    IFarmInputOrder,
    IFarmInputProduct, IInputMessage,
    ISupplierUserProfile
} from "constants/interfaces";
import {connect} from "react-redux";
import {Divider} from '@material-ui/core';
import OrderChat from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderChat";
import {OrderSummary} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderSummary";
import {OrderProductInfo} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderProductInfo";
import {getInputProducts, getOrderMessages, sendReplacementOrderMessage, sendTextOrderMessage} from "constants/Api";
import {Loader} from "components/index";

type OrderDetailProps = {
    user: ISupplierUserProfile,
    invoice: IFarmInputInvoice
}

class OrderDetail extends React.Component<OrderDetailProps> {

    state: {
        isEditingProducts: boolean,
        isLoading: boolean,
        messages: IInputMessage[]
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
            Promise.all([getOrderMessages(this.props.invoice.id), getInputProducts()])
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

    refreshMessages(){
        this.setState({isLoadingMessages: true}, () => {
            getOrderMessages(this.props.invoice.id)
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

    handleMessageSend(text: string){
        sendTextOrderMessage(this.props.invoice.id, text)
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
                <div className="order-detail-container roboto">
                    <div className="order-detail-header-container">
                        <div className="header">Order</div>
                        <div className="sub-header">{invoice.invoiceNumber}</div>
                        <Divider variant="middle" />
                        <OrderSummary invoice={invoice}/>
                        <Divider variant="middle" />
                        <OrderProductInfo invoice={invoice} allInputProducts={allInputProducts} onOrderUpdate={updatedOrders => this.handleOrderUpdates(updatedOrders)}/>
                    </div>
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