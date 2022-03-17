import {createContext, useContext} from 'react';

export type SocketContextState = {
  notificationData: any;
  messageData: any;
};
export const socketState: SocketContextState = {
  notificationData: null,
  messageData: null,
};

const SocketContext = createContext(socketState);

export const useSocketContext = (): SocketContextState =>
  useContext(SocketContext);
export default SocketContext;
