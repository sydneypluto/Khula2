import React from 'react'
import TextField from '@material-ui/core/TextField'
import {raTOGGLE_SIDEPANEL} from 'appredux/actions'
import {ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import moment from "moment";
import {OrderRow} from "screens/Dashboard/Orders/OrdersTable";

type OrderDetailsProps = {
    user: ISupplierUserProfile,
    order: OrderRow //todo create order interface based on API
}

class OrderDetails extends React.Component<OrderDetailsProps> {

    componentDidMount() {
    }

    cancel() {
        raTOGGLE_SIDEPANEL(false, undefined)
    }

    chat() {
        const { user } = this.props
        //todo navigate to chat
    }

    formatDate(date: Date) {
        return moment(date).format("YYYY-MM-DD");
    }

    render() {

        const { orderNumber, date, farmerName, paymentMethod, deliveryMethod, orderStatus } = this.props.order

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
                                label="Order Number"
                                variant="outlined"
                                value={orderNumber}
                            />
                            <br/>
                            <TextField
                                disabled
                                className="text-input"
                                label="Date"
                                variant="outlined"
                                value={this.formatDate(date)}
                            />
                            <br/>
                            <TextField
                                disabled
                                className="text-input"
                                label="Farmer"
                                variant="outlined"
                                value={farmerName}
                            />
                            <br/>
                            <TextField
                                disabled
                                className="text-input"
                                label="Payment Method"
                                variant="outlined"
                                value={paymentMethod}
                            />
                            <br/>
                            <TextField
                                disabled
                                className="text-input"
                                label="Delivery Method"
                                variant="outlined"
                                value={deliveryMethod}
                            />
                            <br/>
                            <TextField
                                disabled
                                className="text-input"
                                label="Order Status"
                                variant="outlined"
                                value={orderStatus}
                            />
                            <br/>
                        </form>
                        <div className="btns row">
                            <div className="bck-btn next-btn white-btn pointer" onClick={() => this.cancel()}>Cancel</div>
                            <div className="bck-btn next-btn pointer" onClick={() => this.chat()}>Chat</div>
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
