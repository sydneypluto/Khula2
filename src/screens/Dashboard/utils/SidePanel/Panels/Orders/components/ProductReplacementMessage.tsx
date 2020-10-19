import {IInputMessage} from "constants/interfaces";
import {_NumberWithSpaces} from "constants/index";
import {Box, Card, CardContent, Typography} from "@material-ui/core";
import React from "react";

export function ProductReplacementMessage(props: {
    message: IInputMessage,
}) {
    const message = props.message
    const text = `Replace ${message.productData?.previousQuantity} x ${message.productData?.previousProduct.name} @ R${_NumberWithSpaces(message.productData?.previousPrice)} \nwith ${message.productData?.quantity} x ${message.productData?.replacementProduct.name} @ R${_NumberWithSpaces(message.productData?.price)}`
    const isSent = props.message.senderType === "SUPPLIER";
    return (
        <Box key={props.message.id} className={isSent ? "sent-message-container" : "received-message-container"}>
            <Card className={isSent ? "sent-message" : "received-message"}>
                <CardContent>
                    <Typography className="message-text" gutterBottom>
                        {text}
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
}