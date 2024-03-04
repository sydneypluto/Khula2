import {HeaderConfig, Row} from 'components/Table/KhulaSupplierTable';
import {ISupportCustomer} from 'constants/interfaces';
import moment from 'moment';
import React from 'react';
import {Box, IconButton, Tooltip} from '@material-ui/core';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import SwapHorizIcon from '@material-ui/icons/SwapHoriz';

export const customerTableHeaders = (isAdmin: boolean): HeaderConfig[] => [
  {
    field: 'id',
    title: 'FarmerId',
    isSortable: true,
    isSearchable: true,
    hidden: true,
  },
  {
    field: 'id',
    title: 'User ID',
    isSortable: true,
    isSearchable: true,
    hidden: true,
  },
  {
    field: 'farmerFullName',
    title: 'Farmer',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'farmName',
    title: 'Farm',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'farmHectares',
    title: 'Hectares',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'farmProvince',
    title: 'Province',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'farmAddress',
    title: 'Address',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'lastChatDateFormatted',
    title: 'Last Message',
    isSortable: true,
    sortField: 'lastChatDate',
    isSearchable: true,
    isRightAligned: true,
  },
  {
    field: 'lastChatMessage',
    title: '',
    isSortable: false,
    isSearchable: true,
  },
  {
    field: 'actions',
    title: '',
    isSortable: false,
    isSearchable: false,
    isRightAligned: true,
  },
];

export const customerTableDefaultSortField = 'lastChatDate';

export const customerTableRows = (
  customers: ISupportCustomer[],
  onChangeAccountManager: (customer: ISupportCustomer) => any,
  onSelect: (customer: ISupportCustomer) => any,
): Row[] =>
  customers.map((customer) => ({
    ...customer,
    id: customer.farmer.id,
    farmerId: customer.farmer.id,
    userId: customer.farmer.userId,
    farmerFullName: customer.farmer.name + ' ' + customer.farmer.surname,
    farmName: customer.farmer.farm?.name || '',
    farmHectares: customer.farmer.farm?.sizeHectares || '',
    farmProvince: customer.farmer.farm?.province || '',
    farmAddress: customer.farmer.address || '',
    lastChatDate: customer.lastMessage?.date || '',
    lastChatDateFormatted: customer.lastMessage?.date
      ? moment(customer.lastMessage.date).format('DD MMM YYYY HH:mm')
      : '',
    lastChatMessage: customer.lastMessage?.message,
    actions: (
      <CustomerRowIcons
        onChangeAccountManager={() => onChangeAccountManager(customer)}
        onSelect={() => onSelect(customer)}
      />
    ),
  }));

export const customerTableFilters = [];

function CustomerRowIcons(props: {
  onChangeAccountManager: VoidFunction;
  onSelect: VoidFunction;
}) {
  return (
    <Box display="flex" flexDirection="row">
      <Tooltip
        title="Change account manager"
        aria-label="Change account manager"
      >
        <IconButton
          aria-label="Change account manager"
          size="small"
          onClick={props.onChangeAccountManager}
        >
          <SwapHorizIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
      <Tooltip title="View customer" aria-label="View customer">
        <IconButton
          aria-label="view customer"
          size="small"
          onClick={props.onSelect}
          style={{marginLeft: 8}}
        >
          <ChatBubbleOutlineIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
