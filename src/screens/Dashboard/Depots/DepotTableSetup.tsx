import {HeaderConfig} from 'components/Table/KhulaSupplierTable';
import {IDepot} from 'constants/interfaces';
import React from 'react';
import {Box, IconButton, Tooltip} from '@material-ui/core';
import {_ToTitleCase} from 'constants/index';
import EditIcon from '@material-ui/icons/Edit';
import DeleteOutlineIcon from '@material-ui/icons/DeleteOutline';

export const depotTableHeaders: HeaderConfig[] = [
  {
    field: 'id',
    title: 'Depot',
    isSortable: true,
    isSearchable: false,
    isRightAligned: true,
  },
  {
    field: 'name',
    title: 'Name',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'contact',
    title: 'Contact Name',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'phone',
    title: 'Contact Phone',
    isSortable: false,
    isSearchable: false,
    isRightAligned: false,
  },
  {
    field: 'formattedAddress',
    title: 'Address',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
    maxWidth: 200,
  },
  {
    field: 'actions',
    title: '',
    isSortable: false,
    isSearchable: false,
    isRightAligned: true,
  },
];

export const depotTableRows = (
  depots: IDepot[],
  onEdit: (depot: IDepot) => any,
  onRemove: (depot: IDepot) => any,
) =>
  depots.map((depot) => ({
    ...depot,
    formattedAddress: formattedDepotAddress(depot),
    formattedLatLong: `${depot.latitude}, ${depot.longitude}`,
    actions: (
      <DepotRowIcons
        onEdit={() => onEdit(depot)}
        onRemove={() => onRemove(depot)}
      />
    ),
  }));

export const formattedDepotAddress = (depot: IDepot) => {
  return [
    depot.address1,
    depot.address2,
    depot.address3,
    depot.address4,
    depot.address5,
  ]
    .filter((line) => !!line)
    .map((line) => _ToTitleCase(line))
    .join(', ');
};

function DepotRowIcons(props: {onEdit: () => any; onRemove: () => any}) {
  return (
    <Box display="flex" flexDirection="row">
      <Tooltip title="Edit depot" aria-label="edit depot">
        <IconButton aria-label="edit depot" size="small" onClick={props.onEdit}>
          <EditIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Remove depot" aria-label="remove depot">
        <IconButton
          aria-label="remove depot"
          size="small"
          onClick={props.onRemove}
          style={{color: 'red', marginLeft: 10}}
        >
          <DeleteOutlineIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
