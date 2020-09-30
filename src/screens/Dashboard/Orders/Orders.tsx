import React from 'react';
import {IFarmInputInvoice, IRouteScreenProps} from 'constants/interfaces';
import {OrdersTable} from "screens/Dashboard/Orders/OrdersTable";
import {SIDE_PANEL_VIEW} from "constants/index";
import {raTOGGLE_SIDEPANEL} from "appredux/actions";
import {getDepotOrders} from "constants/Api";
import Loader from "components/Loader/Loader";

export default class Orders extends React.Component<IRouteScreenProps>{

    state: {
        isLoading: boolean
        invoices: IFarmInputInvoice[]
    } = {
        isLoading: true,
        invoices: [],
    }

    componentDidMount(){
        this.setState({isLoading: true}, () => {
            getDepotOrders()
                .then((invoices: IFarmInputInvoice[]) => {
                    this.setState({ invoices, isLoading: false });
                })
                .catch(err => {
                    alert("Error loading depot orders");
                    console.error(err);
                    this.setState({ invoices: [], isLoading: false });
                })
        })
    }

    openOrderDetails(invoice: IFarmInputInvoice) {
        const type = {
            panelType: SIDE_PANEL_VIEW.ORDER_DETAILS,
            data: invoice
        }
        raTOGGLE_SIDEPANEL(true, type, true);
    }

    openOrderChat(invoice: IFarmInputInvoice){
        console.log("opening order chat", invoice)
        const type = {
            panelType: SIDE_PANEL_VIEW.ORDER_CHAT,
            data: invoice
        }
        raTOGGLE_SIDEPANEL(true, type, true);
    }

    render() {
        const { isLoading, invoices } = this.state;
        return (
            <div className="orders-container page-container roboto">
                <div className="orders-title">Depot Orders</div>
                {isLoading ?
                    <Loader/> :
                    invoices.length === 0 ?
                        <div className="orders-section">
                            No orders
                        </div>
                        :
                        <div className="orders-section">
                            <OrdersTable
                                invoices={invoices}
                                onInvoiceSelect={invoice => this.openOrderDetails(invoice)}
                                onInvoiceChat={invoice => this.openOrderChat(invoice)}
                            />
                        </div>
                }
            </div>
        )
    }
}

