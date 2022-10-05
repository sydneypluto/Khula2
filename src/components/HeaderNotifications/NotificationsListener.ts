import {useEffect, useRef} from 'react';
import {
  NewQuoteEvent,
  NewQuoteMessageEvent,
  useSocketEvents,
} from 'appsockets/SocketEventProvider';
import {INotification} from 'constants/interfaces';
import {reduxAddNotification} from 'appredux/actions';
import NotificationSound from 'assets/sounds/notification.mp3';

export function useNotificationListener() {
  const {
    newQuote,
    newQuoteMessage,
    newInvoice,
    newInvoiceMessage,
  } = useSocketEvents();

  const audioObj = useRef(new Audio(NotificationSound));
  const playNotificationSound = () => audioObj?.current?.play();

  useEffect(() => {
    if (!newQuote) return;
    handleNewNotification(newQuoteNotification(newQuote));
  }, [newQuote]);

  useEffect(() => {
    if (!newQuoteMessage) return;
    handleNewNotification(newQuoteMessageNotification(newQuoteMessage));
  }, [newQuoteMessage]);

  useEffect(() => {
    if (!newInvoice) return;
    handleNewNotification(newInvoiceNotification(newInvoice));
  }, [newInvoice]);

  useEffect(() => {
    if (!newInvoiceMessage) return;
    handleNewNotification(newInvoiceMessageNotification(newInvoiceMessage));
  }, [newInvoiceMessage]);

  const handleNewNotification = (notification: INotification) => {
    playNotificationSound();
    reduxAddNotification(notification);
  };
}

const newQuoteNotification = (newQuote: NewQuoteEvent): INotification => ({
  id: `quote#${newQuote.quote.id}`,
  date: new Date(),
  heading: `New quote #${newQuote.quote.id}`,
  body: `Total R${newQuote.quote.total}`,
  link: `/quotes/${newQuote.quote.id}`,
});

const newQuoteMessageNotification = (
  newQuoteMessage: NewQuoteMessageEvent,
): INotification => ({
  id: `quoteMessage#${newQuoteMessage.message.id}`,
  date: new Date(),
  heading: `New message from ${newQuoteMessage.sender.name}`,
  body: `Quote #${newQuoteMessage.quote.id}`,
  link: `/quotes/${newQuoteMessage.quote.id}`,
});

const newInvoiceNotification = (newOrder: any): INotification => ({
  id: `order#${newOrder.id}`,
  date: new Date(),
  heading: `New order #${newOrder.id}`,
  body: `Total R${newOrder.productTotal}`,
  link: `/orders/${newOrder.invoice.id}`,
});

const newInvoiceMessageNotification = (
  newInvoiceMessage: any,
): INotification => ({
  id: `orderMessage#${newInvoiceMessage.message.id}`,
  date: new Date(),
  heading: `New message from ${newInvoiceMessage.sender.name}`,
  body: `Invoice #${newInvoiceMessage.invoice.id}`,
  link: `/orders/${newInvoiceMessage.invoice.id}`,
});
