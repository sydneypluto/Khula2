import {IFarmInputProduct, IInputMessage} from "constants/interfaces";
import {_GetSoilPath, _NumberWithSpaces} from "constants/index";
import {Box, Card, CardActionArea, CardContent, CardMedia, Typography} from "@material-ui/core";
import React from "react";
import ArrowRightAltIcon from '@material-ui/icons/ArrowRightAlt';

export function ProductReplacementMessage(props: {
    message: IInputMessage,
}) {
    const message = props.message
    const text = `${message.productData?.previousProduct.name} is unavailable. Do you want to replace with ${message.productData?.replacementProduct.name}?`
    const isSent = props.message.senderType === "SUPPLIER";
    return (
        <Box key={props.message.id} className={isSent ? "sent-message-container" : "received-message-container"}>
            <Card className={isSent ? "sent-message" : "received-message"}>
                <CardContent className="product-replace-message">
                    <Box className="product-replace-container">
                        <ProductReplacement
                            title="Not available:"
                            product={message.productData!.previousProduct}
                            price={message.productData?.previousPrice!}
                        />
                        <ArrowRightAltIcon/>
                        <ProductReplacement
                            title="Replace with:"
                            product={message.productData!.replacementProduct}
                            price={message.productData?.price!}
                        />
                    </Box>
                    <Typography className="message-text" gutterBottom>
                        {text}
                    </Typography>
                    <Box className="response-container">
                        <Typography className="text-highlight" gutterBottom>
                            {message.productData?.response}
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}

function ProductReplacement(props: {
    title: string,
    product: IFarmInputProduct,
    price: number,
}) {
    return (
        <Box className="product-replace-info">
            <Typography className="text" gutterBottom>
                {props.title}
            </Typography>
            <Card>
                <CardMedia
                    className="image"
                    image={props.product.image ? props.product.image : _GetSoilPath()}
                    title={props.product.name}
                />
                <CardContent>
                    <Typography className="text">
                        {props.product.name}
                    </Typography>
                    <Typography className="text">
                        {props.product.category}
                    </Typography>
                    <Typography className="text-highlight">
                        R {_NumberWithSpaces(props.price)}
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
}