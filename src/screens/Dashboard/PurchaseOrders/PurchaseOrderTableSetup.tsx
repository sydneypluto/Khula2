import {HeaderConfig, Row} from 'components/Table/KhulaSupplierTable';
import {IFarmInputPurchaseOrder} from 'constants/interfaces';
import moment from 'moment';
import {_NumberWithSpaces} from 'constants/index';
import React from 'react';
import {Box, IconButton, Tooltip} from '@material-ui/core';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';

export const purchaseOrderTableHeaders = (): HeaderConfig[] => [
  {
    field: 'formattedId',
    title: 'Purchase Order',
    isSortable: true,
    sortField: 'id',
    isSearchable: true,
    searchField: 'id',
    isRightAligned: true,
  },
  {
    field: 'days',
    title: 'Days',
    isSortable: true,
    isSearchable: true,
    isRightAligned: true,
  },
  {
    field: 'formattedDate',
    title: 'Date',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'mainSupplierName',
    title: 'Supplier',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'depotName',
    title: 'Depot',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'farmerFullName',
    title: 'Farmer',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'formattedStatus',
    title: 'Status',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'formattedTotal',
    title: 'Total (R)',
    sortField: 'total',
    isSortable: true,
    isSearchable: false,
    isRightAligned: true,
    noWrap: true,
  },
  {
    field: 'actions',
    title: '',
    isSortable: false,
    isSearchable: false,
    isRightAligned: true,
  },
];

export const purchaseOrderTableRows = (
  orders: IFarmInputPurchaseOrder[],
  onSelect: (order: IFarmInputPurchaseOrder) => any,
): Row[] =>
  orders.map((order) => ({
    ...order,
    formattedId: `KHULA-${order.id}`,
    days: moment().diff(new Date(parseInt(order.createdDate)), 'days'),
    formattedDate: moment(new Date(parseInt(order.createdDate))).format(
      'YYYY-MM-DD',
    ),
    mainSupplierName: order.invoice.depot?.mainSupplier?.name || '',
    depotName: order.invoice.depot?.name || '',
    farmerFullName:
      order.invoice.farmer.name + ' ' + order.invoice.farmer.surname,
    formattedTotal: 'R ' + _NumberWithSpaces(order.invoice.total), // todo should be vat excl
    actions: <PurchaseOrderRowIcons onSelect={() => onSelect(order)} />,
  }));

export const purchaseOrderTableFilters = [];

function PurchaseOrderRowIcons(props: {onSelect: () => any}) {
  return (
    <Box display="flex" flexDirection="row">
      <Tooltip title="View purchase order" aria-label="View purchase order">
        <IconButton
          aria-label="view purchase order"
          size="small"
          onClick={props.onSelect}
        >
          <ChatBubbleOutlineIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
