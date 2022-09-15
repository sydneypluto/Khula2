import {createContext, useContext} from 'react';

export type SocketContextState = {
  notificationData: any;
  messageData: any;
  newOrderData: any;
  newInvoiceMessage: any;
  refreshInvoiceMessages: any;
};
export const socketState: SocketContextState = {
  notificationData: null,
  messageData: null,
  newOrderData: null,
  newInvoiceMessage: null,
  refreshInvoiceMessages: null,
};

const SocketContext = createContext(socketState);

export const useSocketContext = (): SocketContextState =>
  useContext(SocketContext);
export default SocketContext;
