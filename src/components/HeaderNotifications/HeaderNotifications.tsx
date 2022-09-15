import React, {useRef, useState, useEffect} from 'react';
import NotificationItem, {
  INotificationItem,
} from './components/NotificationItem';
import Lottie from 'react-lottie';
import animationData from 'assets/animations/notification-bell.json';
import {useSocketContext} from 'appsockets/context';
import BrowserNotificationService from 'services/BrowserNotificationService';
import DropDownList from 'components/DropDownList/DropDownList';

const HeaderNotifications = () => {
  const containerRef = useRef(null);
  const dropdownRef: any = useRef(null);
  const [newNotifications, setNewNotifications] = useState<number>(0);
  const [notifications, setNotifications] = useState<Array<INotificationItem>>(
    [],
  );
  const [open, setOpenList] = useState<boolean>(false);
  const {newOrderData, newInvoiceMessage, newQuoteMessage} = useSocketContext();

  useEffect(() => {
    if (newOrderData) {
      const notif: INotificationItem = {
        heading: `You have a new order from for ${newOrderData.brandSupplier.name}`,
        body: `Order is for R${newOrderData.productTotal} `,
        path: `/orders/${newOrderData.invoice.id}`,
      };
      handleNotification(notif);
    }
  }, [newOrderData]);

  useEffect(() => {
    if (newInvoiceMessage) {
      console.log(newInvoiceMessage);
      const notif: INotificationItem = {
        heading: `You have a new message from ${newInvoiceMessage.sender}`,
        body: `For invoice $ Khul- ${newInvoiceMessage.invoice.id}`,
        path: `/orders/${newInvoiceMessage.invoice.id}`,
      };
      handleNotification(notif);
    }
  }, [newInvoiceMessage]);

  useEffect(() => {
    if (newQuoteMessage) {
      console.log(newQuoteMessage);
      const notif: INotificationItem = {
        heading: `You have a new message from ${newQuoteMessage.sender}`,
        body: `For invoice $ Quote  # ${newQuoteMessage.quote.id}`,
        path: `/quotes/${newQuoteMessage.quote.id}`,
      };
      handleNotification(notif);
    }
  }, [newQuoteMessage]);

  // useEffect(() => {
  //   if (deliveryResponseData) {
  //     const farmName = deliveryResponseData?.farmName;
  //     const orderId = deliveryResponseData?.id;
  //     const state = deliveryResponseData?.state;
  //     const intro = farmName
  //       ? `${farmName} has updated order #KHULA-${orderId}`
  //       : `Order #KHULA-${orderId} updated`;
  //     const notif: INotificationItem = {
  //       heading: `You have a new delivery update`,
  //       body: `${intro}. State is now: ${state}`,
  //       path: `/delivery/${orderId}`,
  //     };
  //     handleNotification(notif);
  //   }
  // }, [deliveryResponseData]);
  //
  // useEffect(() => {
  //   if (supplierTermsData) {
  //     const notif: INotificationItem = {
  //       heading: supplierTermsData?.title,
  //       body: supplierTermsData?.body,
  //       path: `/suppliers`,
  //     };
  //     handleNotification(notif);
  //   }
  // }, [supplierTermsData]);
  const handleNotification = (notification: INotificationItem) => {
    let count = newNotifications;
    let notificationsList = notifications;
    count++;
    BrowserNotificationService.addCount(1);
    notificationsList.unshift(notification);
    notificationsList = notificationsList.slice(0, 5);
    setNewNotifications(count);
    setNotifications(notificationsList);
  };

  const listener = (event: any) => {
    const container: any = containerRef?.current;
    if (!container || container?.contains(event.target)) {
      return;
    }
    document.removeEventListener('mousedown', listener);
    document.removeEventListener('touchstart', listener);
    setOpenList(false);
  };
  const onToggleList = () => {
    const shouldShow = !open;
    setOpenList(shouldShow);
    BrowserNotificationService.subtractCount(newNotifications);
    setNewNotifications(0);
    if (containerRef && containerRef?.current) {
      if (shouldShow) {
        document.addEventListener('mousedown', listener);
        document.addEventListener('touchstart', listener);
      }
    }
  };
  const defaultOptions = {
    loop: true,
    autoplay: true,
    animationData,
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice',
    },
  };
  return (
    <div className="notifications-container">
      <span
        className="icon fal fa-bell pointer badge-container"
        onClick={() => dropdownRef?.current?.onToggleList?.()}
      >
        {newNotifications > 0 && (
          <div className="badge">{newNotifications}</div>
        )}
      </span>
      <DropDownList className="notifications" ref={dropdownRef}>
        <div className="content col">
          <span className="f-18 font-weight-500 my-2">Notifications</span>
          {notifications.length === 0 ? (
            <div className="col">
              <Lottie
                options={defaultOptions}
                height={200}
                width={200}
                speed={0.5}
                isClickToPauseDisabled={true}
              />
              <span className="f-14 font-weight-400 center-text">
                No new notifications
              </span>
            </div>
          ) : (
            notifications.map((item, i) => (
              <NotificationItem
                key={i}
                heading={item.heading}
                body={item.body}
                path={item.path}
                onClick={() => onToggleList()}
              />
            ))
          )}
        </div>
      </DropDownList>
    </div>
  );
};

export default HeaderNotifications;
