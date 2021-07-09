import {IInputMessage} from 'constants/interfaces';
import {Avatar, Box, Card, Typography} from '@material-ui/core';
import React from 'react';
import moment from 'moment';

export function TextMessage(props: {
  myProfileImage?: string;
  farmerProfileImage: string;
  message: IInputMessage;
}) {
  const {myProfileImage, farmerProfileImage, message} = props;
  const isSent = props.message.senderType === 'SUPPLIER';
  const isReceived = props.message.senderType === 'FARMER';

  return (
    <Box
      key={message.id}
      className={
        isSent ? 'sent-message-container-2' : 'received-message-container-2'
      }
    >
      {isReceived && (
        <Box mr={2}>
          <Avatar src={farmerProfileImage} className={'avatar'} />
        </Box>
      )}
      <Box>
        <Card
          className={isSent ? 'sent-message' : 'received-message'}
          variant="outlined"
        >
          <Typography className="body1">{message.textData?.message}</Typography>
        </Card>
        <Box
          className="caption-container"
          justifyContent={isSent ? 'flex-end' : null}
        >
          <Typography variant="caption" color="textSecondary">
            {moment(message.date).calendar()}
          </Typography>
        </Box>
      </Box>
      {isSent && (
        <Box ml={2}>
          <Avatar src={myProfileImage} className={'avatar'} />
        </Box>
      )}
    </Box>
  );
}
