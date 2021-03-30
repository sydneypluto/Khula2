import React from 'react';
import {Box, IconButton, TextField} from '@material-ui/core';
import SendIcon from '@material-ui/icons/Send';
import {IInputMessage} from 'constants/interfaces';
import {TextMessage} from 'screens/Dashboard/utils/SidePanel/Panels/Orders/components/TextMessage';
// eslint-disable-next-line max-len
import {ProductReplacementMessage} from 'screens/Dashboard/utils/SidePanel/Panels/Orders/components/ProductReplacementMessage';

type OrderChatProps = {
  messages: IInputMessage[];
  onMessageSend: (text: string) => any;
};

export default class OrderChat extends React.Component<OrderChatProps> {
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
          {messages.map((message, index) =>
            message.textData ? (
              <TextMessage key={index} message={message} />
            ) : (
              <ProductReplacementMessage key={index} message={message} />
            ),
          )}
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
