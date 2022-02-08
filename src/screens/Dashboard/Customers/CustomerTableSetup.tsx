import {Filter, HeaderConfig, Row} from 'components/Table/KhulaSupplierTable';
import {ISupportCustomer2} from 'constants/interfaces';
import moment from 'moment';
import React from 'react';
import {Box, IconButton, Tooltip} from '@material-ui/core';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';

type CustomerTableHeaders = (showDepotColumn: boolean) => HeaderConfig[];
export const customerTableHeaders: CustomerTableHeaders = (isAdmin) => [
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

type CustomerTableRows = (
  customers: ISupportCustomer2[],
  onSelect: (customer: ISupportCustomer2) => any,
) => Row[];

export const customerTableRows: CustomerTableRows = (
  customers: ISupportCustomer2[],
  onSelect: (customer: ISupportCustomer2) => any,
) =>
  customers.map((customer) => ({
    ...customer,
    id: customer.farmer.id,
    farmerFullName: customer.farmer.name + ' ' + customer.farmer.surname,
    farmName: customer.farmer.farm?.name || '',
    farmHectares: customer.farmer.farm?.sizeHectares || '',
    farmProvince: customer.farmer.farm?.province || '',
    farmAddress: customer.farmer.address || '',
    lastChatDate: customer.lastMessage?.date,
    lastChatDateFormatted: moment(customer.lastMessage?.date).format(
      'DD MMM YYYY hh:mm',
    ),
    lastChatMessage: customer.lastMessage?.message,
    actions: <CustomerRowIcons onSelect={() => onSelect(customer)} />,
  }));

export const customerTableFilters: Filter[] = [];

function CustomerRowIcons(props: {onSelect: () => any}) {
  return (
    <Box display="flex" flexDirection="row">
      <Tooltip title="View customer" aria-label="View customer">
        <IconButton
          aria-label="view customer"
          size="small"
          onClick={props.onSelect}
        >
          <ChatBubbleOutlineIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
