import React from 'react'
import TextField from '@material-ui/core/TextField'
import {raTOGGLE_SIDEPANEL} from 'appredux/actions'
import {IFarmInputInvoice, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import moment from "moment";
import { makeStyles } from '@material-ui/core/styles';
import Accordion from '@material-ui/core/Accordion';
import AccordionSummary from '@material-ui/core/AccordionSummary';
import AccordionDetails from '@material-ui/core/AccordionDetails';
import Typography from '@material-ui/core/Typography';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';

type OrderDetailsProps = {
    user: ISupplierUserProfile,
    invoice: IFarmInputInvoice
}

function InputsContainer() {

    const useStyles = makeStyles((theme) => ({
        root: {
            width: '100%',
        },
        heading: {
            fontSize: theme.typography.pxToRem(15),
            fontWeight: theme.typography.fontWeightRegular,
        },
    }));

    const classes = useStyles();

    return (
        <div className={classes.root}>
            <Accordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1a-content"
                    id="panel1a-header"
                >
                    <Typography className={classes.heading}>Accordion 1</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Typography>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse malesuada lacus ex,
                        sit amet blandit leo lobortis eget.
                    </Typography>
                </AccordionDetails>
            </Accordion>
            <Accordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel2a-content"
                    id="panel2a-header"
                >
                    <Typography className={classes.heading}>Accordion 2</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Typography>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse malesuada lacus ex,
                        sit amet blandit leo lobortis eget.
                    </Typography>
                </AccordionDetails>
            </Accordion>
        </div>
    );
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
                    <InputsContainer/>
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
