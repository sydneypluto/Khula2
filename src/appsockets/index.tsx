import React, {useState, useEffect} from 'react';
import SocketContext, {SocketContextState, socketState} from './context';
import SocketService from '../services/SocketService';

const SocketProvider = (props: {children: any}) => {
  const [value, setValue] = useState<SocketContextState>(socketState);
  useEffect(() => {
    console.log('Provider In');
    SocketService.on('newMessage', (messageData) => {
      console.log('NEW MESSAGE provider:', messageData);
      setValue((state) => {
        return {...state, messageData};
      });
    });

    return () => {
      SocketService.off('newMessage');
      console.log('Provider Out');
    };
  }, []);
  return (
    <SocketContext.Provider value={value}>
      {props.children}
    </SocketContext.Provider>
  );
};
export default SocketProvider;
