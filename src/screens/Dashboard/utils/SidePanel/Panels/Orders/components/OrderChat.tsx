import React from "react";
import {Box, Card, CardContent, IconButton, TextField, Typography} from "@material-ui/core";
import SendIcon from '@material-ui/icons/Send';

export type Message = {
    text: string
    isMe: boolean
}

type OrderChatProps = {
    messages: Message[]
    onMessageSend: (message: Message) => any
}

export default class OrderChat extends React.Component<OrderChatProps>{

    state: {
        text: string
    } = {
        text: ""
    }

    sendMessage(){
        const trimmedMessage = this.state.text.trim()
        if (!trimmedMessage) return;
        this.props.onMessageSend({isMe: true, text: trimmedMessage})
        this.setState({text: ""})
    }

    handleTextChange(event: any){
        this.setState({text: event.target.value})
    }

    render() {
        const { messages, onMessageSend } = this.props;
        const { text } = this.state

        return (
            <div className="order-chat-container">
                <div className="order-chat-comp-inner">
                    {messages.map((message, index) => (
                        <Box key={index} className={message.isMe ? "sent-message-container" : "received-message-container"}>
                            {message.isMe ? <SentMessage message={message}/> : <ReceivedMessage message={message}/>}
                        </Box>
                    ))}
                </div>
                <Box className="order-chat-input-container">
                    <TextField
                        className="text-input"
                        id="outlined-basic"
                        variant="outlined"
                        size="small"
                        value={text}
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

function ReceivedMessage(props: {
    message: Message,
}) {
    return (
        <Card className="received-message" >
            <CardContent>
                <Typography className="message-text" gutterBottom>
                    {props.message.text}
                </Typography>
            </CardContent>
        </Card>
    );
}

export function SentMessage(props: {
    message: Message,
}) {
    return (
        <Card className="sent-message" >
            <CardContent>
                <Typography className="message-text" gutterBottom>
                    {props.message.text}
                </Typography>
            </CardContent>
        </Card>
    );
}


