import React, {useState, useEffect, useRef} from 'react';
import SocketContext, {SocketContextState, socketState} from './context';
import SocketService from '../services/SocketService';
import NotificationSound from 'assets/sounds/tile-game-reveal.wav';

export enum SocketOnFunctions {
  SUPPLIER_NEW_ORDER = 'supplierNewOrder',
  INVOICE_NEW_MESSAGE = 'invoiceNewMessage',
  QUOTE_NEW_MESSAGE = 'quoteNewMessage',
}
const SocketProvider = (props: {children: any}) => {
  const [value, setValue] = useState<SocketContextState>(socketState);
  const audioObj = useRef(new Audio(NotificationSound));
  const playSound = () => {
    if (audioObj && audioObj.current) {
      audioObj.current.play();
    }
  };
  useEffect(() => {
    SocketService.setupSocket();
    setValue((state) => {
      return {
        ...state,
      };
    });
    SocketService.on(SocketOnFunctions.SUPPLIER_NEW_ORDER, (newOrderData) => {
      playSound();
      setValue((state) => {
        return {...state, newOrderData};
      });
    });

    SocketService.on(
      SocketOnFunctions.INVOICE_NEW_MESSAGE,
      (newInvoiceMessage) => {
        const path = `${window.location.pathname}`;
        if (path !== `/orders/${newInvoiceMessage.invoice.id}`) {
          playSound();
          setValue((state) => {
            return {...state, newInvoiceMessage};
          });
        } else {
          setValue((state) => {
            return {...state, refreshInvoiceMessages: true};
          });
          setValue((state) => {
            return {...state, refreshInvoiceMessages: false};
          });
        }
      },
    );

    SocketService.on(SocketOnFunctions.QUOTE_NEW_MESSAGE, (newQuoteMessage) => {
      const path = `${window.location.pathname}`;
      if (path !== `/quotes/${newQuoteMessage.quote.id}`) {
        playSound();
        setValue((state) => {
          return {...state, newQuoteMessage};
        });
      } else {
        setValue((state) => {
          return {...state, refreshQuoteMessages: true};
        });
        setValue((state) => {
          return {...state, refreshQuoteMessages: false};
        });
      }
    });
  }, []);

  return (
    <SocketContext.Provider value={value}>
      {props.children}
    </SocketContext.Provider>
  );
};
export default SocketProvider;
