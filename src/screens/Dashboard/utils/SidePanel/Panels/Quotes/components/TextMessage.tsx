import {IQuoteMessage} from 'constants/interfaces';
import {Box, Card, CardContent, Typography} from '@material-ui/core';
import React from 'react';

export function TextMessage(props: {message: IQuoteMessage}) {
  const isSent = props.message.senderType === 'SUPPLIER';
  return (
    <Box
      key={props.message.id}
      className={
        isSent ? 'sent-message-container' : 'received-message-container'
      }
    >
      <Card className={isSent ? 'sent-message' : 'received-message'}>
        <CardContent>
          <Typography className="message-text" gutterBottom>
            {props.message.message}
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
