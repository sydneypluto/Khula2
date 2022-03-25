import {FilterGroup, HeaderConfig} from 'components/Table/KhulaSupplierTable';
import {IDepot, IFarmInputProduct} from 'constants/interfaces';
import React from 'react';
import {Box, IconButton, Tooltip} from '@material-ui/core';
import {_NumberWithSpaces} from 'constants/index';
import EditIcon from '@material-ui/icons/Edit';
import CheckIcon from '@material-ui/icons/Check';
import CloseIcon from '@material-ui/icons/Close';

export const productTableHeaders: HeaderConfig[] = [
  {
    field: 'id',
    title: 'Product',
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
    field: 'priceFormatted',
    title: 'Price',
    isSortable: true,
    sortField: 'price',
    isSearchable: false,
    isRightAligned: true,
  },
  {
    field: 'isActiveFormatted',
    title: 'Active',
    isSortable: true,
    sortField: 'isActive',
    isSearchable: false,
    isRightAligned: true,
  },
  {
    field: 'tradeName',
    title: 'Trade Name',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'subCategoryName',
    title: 'Category',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'size',
    title: 'Size',
    isSortable: true,
    isSearchable: true,
    isRightAligned: true,
  },
  {
    field: 'measurement',
    title: 'Meas',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'actions',
    title: '',
    isSortable: false,
    isSearchable: false,
    isRightAligned: true,
  },
];

export const productTableRows = (
  products: IFarmInputProduct[],
  onEdit: (product: IFarmInputProduct) => any,
) =>
  products.map((product) => ({
    ...product,
    priceFormatted: 'R ' + _NumberWithSpaces(product.price),
    isActiveFormatted: product.isActive ? <CheckIcon /> : <CloseIcon />,
    actions: <ProductRowIcons onEdit={() => onEdit(product)} />,
  }));

function ProductRowIcons(props: {onEdit: () => any}) {
  return (
    <Box display="flex" flexDirection="row">
      <Tooltip title="Edit product" aria-label="edit product">
        <IconButton
          aria-label="edit product"
          size="small"
          onClick={props.onEdit}
        >
          <EditIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

const activeFilterGroup: FilterGroup = {
  name: 'Status',
  filters: [
    {
      field: 'isActive',
      value: true,
      title: 'Active',
    },
    {
      field: 'isActive',
      value: false,
      title: 'Inactive',
    },
  ],
};

export const productTableFilters = (depots: IDepot[]): FilterGroup[] => {
  const depotFilterGroup: FilterGroup = {
    name: 'Depots',
    filters: depots.map((depot) => ({
      field: 'depot.id', // todo handle depot filter
      value: depot.id,
      title: depot.name,
    })),
  };
  return [depotFilterGroup, activeFilterGroup];
};
