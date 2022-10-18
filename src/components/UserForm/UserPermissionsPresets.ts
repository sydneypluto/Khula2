import {SupplierUserPermissionIds} from 'constants/index';

export const ADMIN_DEFAULT_VALUES: Record<
  SupplierUserPermissionIds,
  boolean
> = {
  [SupplierUserPermissionIds.COMPANY_READ]: true,
  [SupplierUserPermissionIds.COMPANY_WRITE]: true,
  [SupplierUserPermissionIds.COMPANY_ONBOARD]: false,

  [SupplierUserPermissionIds.TEAM_READ]: true,
  [SupplierUserPermissionIds.TEAM_WRITE]: true,

  [SupplierUserPermissionIds.DEPOT_READ]: true,
  [SupplierUserPermissionIds.DEPOT_WRITE]: true,

  [SupplierUserPermissionIds.CUSTOMER_READ]: true,
  [SupplierUserPermissionIds.CUSTOMER_WRITE]: false,
  [SupplierUserPermissionIds.CUSTOMER_ADD]: false,

  [SupplierUserPermissionIds.CUSTOMER_CHAT_READ]: true,
  [SupplierUserPermissionIds.CUSTOMER_CHAT_WRITE]: true,

  [SupplierUserPermissionIds.PRODUCT_READ]: true,
  [SupplierUserPermissionIds.PRODUCT_WRITE]: true,
  [SupplierUserPermissionIds.PRODUCT_PROMOTE]: true,

  [SupplierUserPermissionIds.DEPOT_PRODUCT_READ]: true,
  [SupplierUserPermissionIds.DEPOT_PRODUCT_WRITE]: true,

  [SupplierUserPermissionIds.QUOTE_READ]: true,
  [SupplierUserPermissionIds.QUOTE_WRITE]: true,
  [SupplierUserPermissionIds.QUOTE_MANAGE_DOCUMENTS]: true,

  [SupplierUserPermissionIds.QUOTE_CHAT_READ]: true,
  [SupplierUserPermissionIds.QUOTE_CHAT_WRITE]: true,

  [SupplierUserPermissionIds.ORDER_READ]: true,
  [SupplierUserPermissionIds.ORDER_WRITE]: true,
  [SupplierUserPermissionIds.ORDER_MANAGE_DOCUMENTS]: true,
  [SupplierUserPermissionIds.ORDER_MANAGE_PAYMENTS]: true,

  [SupplierUserPermissionIds.ORDER_CHAT_READ]: true,
  [SupplierUserPermissionIds.ORDER_CHAT_WRITE]: true,
};

export const SALESPERSON_DEFAULT_VALUES: Record<
  SupplierUserPermissionIds,
  boolean
> = {
  [SupplierUserPermissionIds.COMPANY_READ]: true,
  [SupplierUserPermissionIds.COMPANY_WRITE]: false,
  [SupplierUserPermissionIds.COMPANY_ONBOARD]: false,

  [SupplierUserPermissionIds.TEAM_READ]: true,
  [SupplierUserPermissionIds.TEAM_WRITE]: false,

  [SupplierUserPermissionIds.DEPOT_READ]: true,
  [SupplierUserPermissionIds.DEPOT_WRITE]: false,

  [SupplierUserPermissionIds.CUSTOMER_READ]: true,
  [SupplierUserPermissionIds.CUSTOMER_WRITE]: false,
  [SupplierUserPermissionIds.CUSTOMER_ADD]: false,

  [SupplierUserPermissionIds.CUSTOMER_CHAT_READ]: true,
  [SupplierUserPermissionIds.CUSTOMER_CHAT_WRITE]: true,

  [SupplierUserPermissionIds.PRODUCT_READ]: true,
  [SupplierUserPermissionIds.PRODUCT_WRITE]: false,
  [SupplierUserPermissionIds.PRODUCT_PROMOTE]: false,

  [SupplierUserPermissionIds.DEPOT_PRODUCT_READ]: true,
  [SupplierUserPermissionIds.DEPOT_PRODUCT_WRITE]: false,

  [SupplierUserPermissionIds.QUOTE_READ]: true,
  [SupplierUserPermissionIds.QUOTE_WRITE]: true,
  [SupplierUserPermissionIds.QUOTE_MANAGE_DOCUMENTS]: true,

  [SupplierUserPermissionIds.QUOTE_CHAT_READ]: true,
  [SupplierUserPermissionIds.QUOTE_CHAT_WRITE]: true,

  [SupplierUserPermissionIds.ORDER_READ]: true,
  [SupplierUserPermissionIds.ORDER_WRITE]: true,
  [SupplierUserPermissionIds.ORDER_MANAGE_DOCUMENTS]: true,
  [SupplierUserPermissionIds.ORDER_MANAGE_PAYMENTS]: true,

  [SupplierUserPermissionIds.ORDER_CHAT_READ]: true,
  [SupplierUserPermissionIds.ORDER_CHAT_WRITE]: true,
};

export const ACCOUNTS_DEFAULT_VALUES: Record<
  SupplierUserPermissionIds,
  boolean
> = {
  [SupplierUserPermissionIds.COMPANY_READ]: true,
  [SupplierUserPermissionIds.COMPANY_WRITE]: false,
  [SupplierUserPermissionIds.COMPANY_ONBOARD]: false,

  [SupplierUserPermissionIds.TEAM_READ]: true,
  [SupplierUserPermissionIds.TEAM_WRITE]: true,

  [SupplierUserPermissionIds.DEPOT_READ]: true,
  [SupplierUserPermissionIds.DEPOT_WRITE]: false,

  [SupplierUserPermissionIds.CUSTOMER_READ]: true,
  [SupplierUserPermissionIds.CUSTOMER_WRITE]: false,
  [SupplierUserPermissionIds.CUSTOMER_ADD]: false,

  [SupplierUserPermissionIds.CUSTOMER_CHAT_READ]: true,
  [SupplierUserPermissionIds.CUSTOMER_CHAT_WRITE]: false,

  [SupplierUserPermissionIds.PRODUCT_READ]: true,
  [SupplierUserPermissionIds.PRODUCT_WRITE]: false,
  [SupplierUserPermissionIds.PRODUCT_PROMOTE]: false,

  [SupplierUserPermissionIds.DEPOT_PRODUCT_READ]: true,
  [SupplierUserPermissionIds.DEPOT_PRODUCT_WRITE]: false,

  [SupplierUserPermissionIds.QUOTE_READ]: true,
  [SupplierUserPermissionIds.QUOTE_WRITE]: true,
  [SupplierUserPermissionIds.QUOTE_MANAGE_DOCUMENTS]: true,

  [SupplierUserPermissionIds.QUOTE_CHAT_READ]: true,
  [SupplierUserPermissionIds.QUOTE_CHAT_WRITE]: true,

  [SupplierUserPermissionIds.ORDER_READ]: true,
  [SupplierUserPermissionIds.ORDER_WRITE]: true,
  [SupplierUserPermissionIds.ORDER_MANAGE_DOCUMENTS]: true,
  [SupplierUserPermissionIds.ORDER_MANAGE_PAYMENTS]: true,

  [SupplierUserPermissionIds.ORDER_CHAT_READ]: true,
  [SupplierUserPermissionIds.ORDER_CHAT_WRITE]: true,
};

export const ADVISOR_DEFAULT_VALUES: Record<
  SupplierUserPermissionIds,
  boolean
> = {
  [SupplierUserPermissionIds.COMPANY_READ]: true,
  [SupplierUserPermissionIds.COMPANY_WRITE]: false,
  [SupplierUserPermissionIds.COMPANY_ONBOARD]: false,

  [SupplierUserPermissionIds.TEAM_READ]: true,
  [SupplierUserPermissionIds.TEAM_WRITE]: false,

  [SupplierUserPermissionIds.DEPOT_READ]: true,
  [SupplierUserPermissionIds.DEPOT_WRITE]: false,

  [SupplierUserPermissionIds.CUSTOMER_READ]: true,
  [SupplierUserPermissionIds.CUSTOMER_WRITE]: true,
  [SupplierUserPermissionIds.CUSTOMER_ADD]: false,

  [SupplierUserPermissionIds.CUSTOMER_CHAT_READ]: true,
  [SupplierUserPermissionIds.CUSTOMER_CHAT_WRITE]: true,

  [SupplierUserPermissionIds.PRODUCT_READ]: true,
  [SupplierUserPermissionIds.PRODUCT_WRITE]: false,
  [SupplierUserPermissionIds.PRODUCT_PROMOTE]: false,

  [SupplierUserPermissionIds.DEPOT_PRODUCT_READ]: true,
  [SupplierUserPermissionIds.DEPOT_PRODUCT_WRITE]: false,

  [SupplierUserPermissionIds.QUOTE_READ]: false,
  [SupplierUserPermissionIds.QUOTE_WRITE]: false,
  [SupplierUserPermissionIds.QUOTE_MANAGE_DOCUMENTS]: false,

  [SupplierUserPermissionIds.QUOTE_CHAT_READ]: false,
  [SupplierUserPermissionIds.QUOTE_CHAT_WRITE]: false,

  [SupplierUserPermissionIds.ORDER_READ]: false,
  [SupplierUserPermissionIds.ORDER_WRITE]: false,
  [SupplierUserPermissionIds.ORDER_MANAGE_DOCUMENTS]: false,
  [SupplierUserPermissionIds.ORDER_MANAGE_PAYMENTS]: false,

  [SupplierUserPermissionIds.ORDER_CHAT_READ]: false,
  [SupplierUserPermissionIds.ORDER_CHAT_WRITE]: false,
};
