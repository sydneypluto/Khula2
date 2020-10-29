import React from "react";
import {Box, IconButton, Paper, TextField} from "@material-ui/core";
import SendIcon from '@material-ui/icons/Send';
import {IInputMessage} from "constants/interfaces";
import {TextMessage} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/TextMessage";
import {ProductReplacementMessage} from "screens/Dashboard/utils/SidePanel/Panels/Orders/components/ProductReplacementMessage";
import Typography from "@material-ui/core/Typography";

type OrderChatProps = {
    messages: IInputMessage[]
    onMessageSend: (text: string) => any
}

export default class OrderChat extends React.Component<OrderChatProps>{

    state: {
        messageText: string
    } = {
        messageText: ""
    }

    sendMessage(){
        const trimmedMessage = this.state.messageText.trim()
        if (!trimmedMessage) return;
        this.props.onMessageSend(trimmedMessage)
        this.setState({messageText: ""})
    }

    handleTextChange(event: any){
        this.setState({messageText: event.target.value})
    }

    render() {
        const { messages } = this.props;
        const { messageText } = this.state

        return (
            <div className="order-chat-container">
                <Paper className="order-chat-heading-container">
                    <Typography className="heading">Farmer Chat</Typography>
                </Paper>
                <div className="order-chat-comp-inner">
                    {messages.map((message, index) =>
                        message.textData ?
                            <TextMessage key={index} message={message}/> :
                            <ProductReplacementMessage key={index} message={message}/>
                    )}
                </div>
                <Box className="order-chat-input-container">
                    <TextField
                        className="text-input"
                        id="outlined-basic"
                        variant="outlined"
                        size="small"
                        value={messageText}
                        onChange={(event: any) => this.handleTextChange(event)}
                    />
                    <IconButton className="send-button" size="small" onClick={() => this.sendMessage()}>
                        <SendIcon />
                    </IconButton>
                </Box>
            </div>
        )
    }
}


