import {HeaderConfig} from 'components/Table/KhulaSupplierTable';
import {IFarmInputProduct} from 'constants/interfaces';
import React from 'react';
import {Box, IconButton, Tooltip} from '@material-ui/core';
import {_NumberWithSpaces} from 'constants/index';
import EditIcon from '@material-ui/icons/Edit';
import DeleteOutlineIcon from '@material-ui/icons/DeleteOutline';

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
    field: 'tradeName',
    title: 'Trade Name',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'activeIngredient',
    title: 'Active Ingredient',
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
    title: 'Measurement',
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
  onRemove: (product: IFarmInputProduct) => any,
) =>
  products.map((product) => ({
    ...product,
    priceFormatted: 'R ' + _NumberWithSpaces(product.price),
    actions: (
      <ProductRowIcons
        onEdit={() => onEdit(product)}
        onRemove={() => onRemove(product)}
      />
    ),
  }));

function ProductRowIcons(props: {onEdit: () => any; onRemove: () => any}) {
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
      <Tooltip title="Remove product" aria-label="remove product">
        <IconButton
          aria-label="remove product"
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
