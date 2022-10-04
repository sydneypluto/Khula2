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
  heading: `You have a new order #${newOrder.id}`,
  body: `Total R${newOrder.productTotal}`,
  link: `/orders/${newOrder.invoice.id}`,
});

const newInvoiceMessageNotification = (
  newInvoiceMessage: any,
): INotification => ({
  id: `orderMessage#${newInvoiceMessage.message.id}`,
  heading: `You have a new message from ${newInvoiceMessage.sender}`,
  body: `Related to invoice #${newInvoiceMessage.invoice.id}`,
  link: `/orders/${newInvoiceMessage.invoice.id}`,
});

const newQuoteMessageNotification = (newQuoteMessage: any): INotification => ({
  id: `quoteMessage#${newQuoteMessage.id}`,
  heading: `You have a new message from ${newQuoteMessage.sender}`,
  body: `Related to quote #${newQuoteMessage.quote.id}`,
  link: `/quotes/${newQuoteMessage.quote.id}`,
});
