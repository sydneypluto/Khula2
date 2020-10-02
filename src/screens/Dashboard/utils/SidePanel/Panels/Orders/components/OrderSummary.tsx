import {IFarmInputInvoice} from "constants/interfaces";
import moment from "moment";
import Accordion from "@material-ui/core/Accordion";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import Typography from "@material-ui/core/Typography";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import {Box} from "@material-ui/core";
import React from "react";

export function OrderSummary(props: { invoice: IFarmInputInvoice }) {

    function formatDate(date: Date): string {
        return moment(date).format("YYYY-MM-DD");
    }

    return (
        <div className="order-summary-container">
            <Accordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon/>}
                    aria-controls="panel1a-content"
                    id="panel1a-header"
                >
                    <Typography className="heading">Details</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Box className="order-summary-inner-container">
                        <Box className="date-container">
                            Date: {formatDate(new Date(parseInt(props.invoice.insertedDate)))}
                        </Box>
                        <Box className="farmers-container">
                            Farmer: {props.invoice.farmer.name + " " + props.invoice.farmer.surname}
                        </Box>
                    </Box>
                </AccordionDetails>
            </Accordion>
        </div>
    );
}