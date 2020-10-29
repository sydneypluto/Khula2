import {IFarmInputInvoice} from "constants/interfaces";
import Accordion from "@material-ui/core/Accordion";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import Typography from "@material-ui/core/Typography";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import {Avatar, Card, CardContent, CardHeader} from "@material-ui/core";
import React from "react";

export function FarmInformation(props: { invoice: IFarmInputInvoice }) {

    const invoice = props.invoice;
    const farmer = invoice.farmer;
    const farmerFullName = farmer.name + " " + farmer.surname

    return (
        <div className="farm-information-container">
            <Accordion elevation={0}>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon/>}
                    aria-controls="panel1a-content"
                    id="panel1a-header"
                >
                    <Typography className="heading">Farm Information</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Card variant="outlined" className="farm-information-card">
                        <CardHeader
                            avatar={
                                <Avatar src={farmer.image}>
                                    {farmerFullName.charAt(0)}
                                </Avatar>
                            }
                            title={farmerFullName}
                            subheader={farmer.farm?.name}
                        />
                        <CardContent>
                            <Typography variant="body2" component="p" gutterBottom>
                                {farmer.email}
                            </Typography>
                            <Typography variant="body2" component="p" color="textSecondary" gutterBottom>
                                {farmer.phone}
                            </Typography>
                            <Typography variant="body2" component="p" color="textSecondary" gutterBottom>
                                {farmer.farm?.province}
                            </Typography
                            ><Typography variant="body2" component="p" color="textSecondary">
                                {farmer.farm?.sizeHectares} Hectares
                            </Typography>
                        </CardContent>
                    </Card>
                </AccordionDetails>
            </Accordion>
        </div>
    );
}