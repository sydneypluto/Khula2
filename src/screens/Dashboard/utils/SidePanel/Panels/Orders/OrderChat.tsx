import React from 'react'
import TextField from '@material-ui/core/TextField'
import {raTOGGLE_SIDEPANEL} from 'appredux/actions'
import {IFarmInputInvoice, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import moment from "moment";

type OrderDetailsProps = {
    user: ISupplierUserProfile,
    invoice: IFarmInputInvoice
}

class OrderChat extends React.Component<OrderDetailsProps> {

    componentDidMount() {
    }

    cancel() {
        raTOGGLE_SIDEPANEL(false, undefined)
    }

    render() {

        const invoice = this.props.invoice

        return (
            //todo create generic side panel container
            <div className="add-member-container roboto">
                <div>
                    <div className="header">Order Chat</div>
                    <div className="sub-header">{invoice.invoiceNumber}</div>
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

export default connect(mapStateToProps)(OrderChat)
