import {createContext, useContext} from 'react';

export type SocketContextState = {
  notificationData: any;
  messageData: any;
  newOrderData: any;
  newInvoiceMessage: any;
  newQuoteMessage: any;
  refreshInvoiceMessages: any;
  refreshQuoteMessages: any;
};
export const socketState: SocketContextState = {
  notificationData: null,
  messageData: null,
  newOrderData: null,
  newInvoiceMessage: null,
  newQuoteMessage: null,
  refreshInvoiceMessages: null,
  refreshQuoteMessages: null,
};

const SocketContext = createContext(socketState);

export const useSocketContext = (): SocketContextState =>
  useContext(SocketContext);
export default SocketContext;
