import React from 'react'
import TextField from '@material-ui/core/TextField'
import {raTOGGLE_SIDEPANEL} from 'appredux/actions'
import {IFarmInputInvoice, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import moment from "moment";
import {SIDE_PANEL_VIEW} from "constants/index";

type OrderDetailsProps = {
    user: ISupplierUserProfile,
    invoice: IFarmInputInvoice
}

class OrderDetails extends React.Component<OrderDetailsProps> {

    componentDidMount() {
    }

    cancel() {
        raTOGGLE_SIDEPANEL(false, undefined)
    }

    openOrderChat(){
        const invoice = this.props.invoice;
        const type = {
            panelType: SIDE_PANEL_VIEW.ORDER_CHAT,
            data: invoice
        }
        raTOGGLE_SIDEPANEL(true, type, true);
    }

    formatDate(date: Date) {
        return moment(date).format("YYYY-MM-DD");
    }

    formatOrderStatus(): string {
        const invoice = this.props.invoice
        let currStep = invoice.orderStatus.find(s => s.status === "IN_PROGRESS");
        currStep = currStep ? currStep : invoice.orderStatus[0];
        return currStep.description;
    }

    render() {

        const invoice = this.props.invoice

        return (
            //todo create generic side panel container
            <div className="add-member-container roboto">
                <div>
                    <div className="header">Order Details</div>
                    <div className="form">
                        <form noValidate autoComplete="off">
                            <TextField
                                disabled
                                className="text-input"
                                label="Invoice Number"
                                variant="outlined"
                                value={invoice.invoiceNumber}
                            />
                            <br/>
                            <TextField
                                disabled
                                className="text-input"
                                label="Date"
                                variant="outlined"
                                value={this.formatDate(new Date(parseInt(invoice.insertedDate)))}
                            />
                            <br/>
                            <TextField
                                disabled
                                className="text-input"
                                label="Farmer"
                                variant="outlined"
                                value={invoice.farmer.name + " " + invoice.farmer.surname}
                            />
                            <br/>
                            <TextField
                                disabled
                                className="text-input"
                                label="Order Status"
                                variant="outlined"
                                value={this.formatOrderStatus()}
                            />
                            <br/>
                        </form>
                        <div className="btns row">
                            <div className="bck-btn next-btn white-btn pointer" onClick={() => this.cancel()}>Cancel</div>
                            <div className="bck-btn next-btn pointer" onClick={() => this.openOrderChat()}>Chat</div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }
}

function mapStateToProps(state: any) {
    return ({
        user: state.user,
    });
}

export default connect(mapStateToProps)(OrderDetails)
