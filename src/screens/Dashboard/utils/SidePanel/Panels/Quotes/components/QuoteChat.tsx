import React from 'react';
import {Box, IconButton, TextField} from '@material-ui/core';
import SendIcon from '@material-ui/icons/Send';
import {IQuoteMessage} from 'constants/interfaces';
import {TextMessage} from 'screens/Dashboard/utils/SidePanel/Panels/Quotes/components/TextMessage';

type QuoteChatProps = {
  messages: IQuoteMessage[];
  onMessageSend: (text: string) => any;
};

export class QuoteChat extends React.Component<QuoteChatProps> {
  state: {
    messageText: string;
  } = {
    messageText: '',
  };

  private messagesEnd?: any;

  sendMessage() {
    const trimmedMessage = this.state.messageText.trim();
    if (!trimmedMessage) return;
    this.props.onMessageSend(trimmedMessage);
    this.setState({messageText: ''});
  }

  handleTextChange(event: any) {
    this.setState({messageText: event.target.value});
  }

  scrollToBottom() {
    this.messagesEnd?.scrollIntoView({behavior: 'smooth'});
  }

  componentDidMount() {
    this.scrollToBottom();
  }

  componentDidUpdate() {
    this.scrollToBottom();
  }

  render() {
    const {messages} = this.props;
    const {messageText} = this.state;

    return (
      <div className="order-chat-container">
        <div className="order-chat-comp-inner">
          {messages.map((message) => (
            <TextMessage key={message.id} message={message} />
          ))}
          <div
            style={{float: 'left', clear: 'both'}}
            ref={(element) => (this.messagesEnd = element)}
          />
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
          <IconButton
            className="send-button"
            size="small"
            onClick={() => this.sendMessage()}
          >
            <SendIcon />
          </IconButton>
        </Box>
      </div>
    );
  }
}
