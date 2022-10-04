import {useEffect} from 'react';
import {useSocketContext} from 'appsockets/context';
import {INotification} from 'constants/interfaces';
import {reduxAddNotification} from 'appredux/actions';

export function useNewNotificationsListener() {
  const {newOrderData, newInvoiceMessage, newQuoteMessage} = useSocketContext();

  useEffect(() => {
    if (!newQuoteMessage) return;
    handleNewNotification(newQuoteMessageNotification(newQuoteMessage));
  }, [newQuoteMessage]);

  useEffect(() => {
    if (!newOrderData) return;
    handleNewNotification(newInvoiceNotification(newOrderData));
  }, [newOrderData]); // todo rename newOrderData to newInvoice

  useEffect(() => {
    if (!newInvoiceMessage) return;
    handleNewNotification(newInvoiceMessageNotification(newInvoiceMessage));
  }, [newInvoiceMessage]);

  const handleNewNotification = (notification: INotification) => {
    reduxAddNotification(notification);
  };
}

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
  heading: `New message from ${newInvoiceMessage.sender}`,
  body: `Invoice #${newInvoiceMessage.invoice.id}`,
  link: `/orders/${newInvoiceMessage.invoice.id}`,
});

const newQuoteMessageNotification = (newQuoteMessage: any): INotification => ({
  id: `quoteMessage#${newQuoteMessage.id}`,
  date: new Date(),
  heading: `New message from ${newQuoteMessage.sender}`,
  body: `Quote #${newQuoteMessage.quote.id}`,
  link: `/quotes/${newQuoteMessage.quote.id}`,
});
