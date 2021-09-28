import React, {useState, useEffect} from 'react';
import SocketContext, {SocketContextState, socketState} from './context';
import SocketService from '../services/SocketService';

const SocketProvider = (props: {children: any}) => {
  const [value, setValue] = useState<SocketContextState>(socketState);
  useEffect(() => {
    SocketService.on('newMessage', (messageData) => {
      setValue((state) => {
        return {...state, messageData};
      });
    });

    return () => {
      SocketService.off('newMessage');
    };
  }, []);
  return (
    <SocketContext.Provider value={value}>
      {props.children}
    </SocketContext.Provider>
  );
};
export default SocketProvider;
