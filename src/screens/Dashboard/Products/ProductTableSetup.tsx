import {
  FilterGroup,
  HeaderConfig,
  Row,
} from 'components/Table/KhulaSupplierTable';
import {
  IFarmInputProduct,
  IFarmInputProductInput,
  IFarmInputProductSubSubCategory,
} from 'constants/interfaces';
import React, { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Checkbox,
  IconButton,
  Tooltip,
} from '@material-ui/core';
import { _NumberWithSpaces } from 'constants/index';
import EditIcon from '@material-ui/icons/Edit';
import CheckIcon from '@material-ui/icons/Check';
import CloseIcon from '@material-ui/icons/Close';
import FilterNoneIcon from '@material-ui/icons/FilterNone';
import { apiUpdateInputProduct } from 'constants/Api';
import { reduxUpdateProduct } from 'appredux/actions';

/** Table headers */
export const productTableHeaders = (args: {
  canPromote: boolean;
}): HeaderConfig[] => [
  {
    field: 'id',
    title: 'Product',
    isSortable: true,
    isSearchable: true,
    isRightAligned: true,
  },
  {
    field: 'stockCode',
    title: 'Stock Code',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
    hidden: true,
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
    title: 'Default Price',
    isSortable: true,
    sortField: 'price',
    isSearchable: false,
    isRightAligned: true,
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
  ...(args.canPromote
    ? [
      {
        field: 'promotionActions',
        title: 'Promotion',
        isSortable: false,
        isSearchable: false,
        isCenterAligned: true,
      },
    ]
    : []),
  {
    field: 'productIsActiveCheckbox',
    title: 'Active',
    isSortable: true,
    sortField: 'isActive',
    isSearchable: false,
    isCenterAligned: true,
  },
  {
    field: 'actions',
    title: '',
    isSortable: false,
    isSearchable: false,
    isRightAligned: true,
  },
];

/**
 * Build row array for the table,
 * removing the ...product spread and
 * explicitly listing columns that match Row constraints.
 */
export const productTableRows = (
  products: IFarmInputProduct[],
  subSubCategories: IFarmInputProductSubSubCategory[],
  onEdit: (product: IFarmInputProduct) => void,
  onCopy: (product: IFarmInputProduct) => void,
  onPromote: (product: IFarmInputProduct) => void,
  onCancelPromotion: (product: IFarmInputProduct) => void,
  canWrite: boolean,
): Row[] => {
  return products.map((product) => {
    // Provide an explicit `id` for the Row.
    const rowId = product.id; // numeric or string, whichever your row expects

    // Lookup subcategory name
    const subCatName =
      subSubCategories.find((cat) => cat.id === product.subCategoryId)?.name ||
      '';

    return {
      /** Required "id" property for Row. */
      id: rowId,

      /** Additional columns. They must be string | number | boolean | Date | ReactNode, etc. */
      stockCode: product.stockCode,
      name: product.name || '',
      size: product.size || '',
      measurement: product.measurement || '',
      subCategoryName: subCatName,

      /** A React element for the price */
      priceFormatted: (
        <ProductPrice
          retailPrice={product.price}
          promotedPrice={product.promotedPrice}
        />
      ),

      /** A React element for the Active icon */
      isActiveFormatted: product.isActive ? <CheckIcon /> : <CloseIcon />,

      /** The checkbox for toggling active/inactive */
      productIsActiveCheckbox: (
        <ProductIsActiveCheckbox product={product} disabled={!canWrite} />
      ),

      /** If you need a hidden or boolean for searching/filtering by isPromoted: */
      isPromoted: Boolean(product.promotedPrice),

      /** The promotion action buttons */
      promotionActions: (
        <PromotionActions
          isPromoted={!!product.promotedPrice}
          onPromote={() => onPromote(product)}
          onCancel={() => onCancelPromotion(product)}
        />
      ),

      /** The row's "actions" cell with edit/copy icons */
      actions: (
        <ProductRowIcons onEdit={() => onEdit(product)} onCopy={() => onCopy(product)} />
      ),

      /**
       * If you want searching/filtering by isInAllProducts or any other hidden fields,
       * define them as strings/booleans, or skip them if not needed in the row object.
       */
      isInAllProducts: true,
    };
  });
};

/** A small React element for displaying price + discount badge */
function ProductPrice(props: { retailPrice: number; promotedPrice?: number }) {
  const discount = !props.promotedPrice
    ? 0
    : props.retailPrice - props.promotedPrice;
  const discountPercentage =
    discount === 0
      ? ''
      : (-(discount / props.retailPrice) * 100).toFixed(0) + '%';

  return (
    <div>
      <Badge
        className="discount-badge"
        invisible={!discount}
        badgeContent={discountPercentage}
      >
        R {_NumberWithSpaces(props.promotedPrice || props.retailPrice)}
      </Badge>
    </div>
  );
}

function ProductRowIcons(props: { onEdit: () => void; onCopy: () => void }) {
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

      <Tooltip title="Copy product" aria-label="copy product">
        <IconButton
          aria-label="copy product"
          size="small"
          onClick={props.onCopy}
          style={{ marginLeft: 8 }}
        >
          <FilterNoneIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

function PromotionActions(props: {
  isPromoted: boolean;
  onPromote: VoidFunction;
  onCancel: VoidFunction;
}) {
  return (
    <Box display="flex" flexDirection="row" justifyContent="center">
      {!props.isPromoted && (
        <Button
          className="promote-button"
          size="small"
          onClick={props.onPromote}
          variant="contained"
          disableElevation
        >
          Promote
        </Button>
      )}

      {props.isPromoted && (
        <Button
          className="cancel-button"
          size="small"
          onClick={props.onCancel}
          variant="contained"
          disableElevation
        >
          Cancel
        </Button>
      )}
    </Box>
  );
}

/** Active/inactive checkbox that updates the product's isActive. */
const ProductIsActiveCheckbox = (props: {
  product: IFarmInputProduct;
  disabled: boolean;
}) => {
  const [isActive, setIsActive] = useState(props.product.isActive);

  const handleIsActiveChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const updatedIsActive = event.target.checked;
    setIsActive(updatedIsActive);

    const update: Partial<IFarmInputProductInput> = {
      id: props.product.id,
      isActive: updatedIsActive,
    };

    apiUpdateInputProduct(update)
      .then((productUpdate) => {
        reduxUpdateProduct(productUpdate);
      })
      .catch((err) => {
        console.error('Failed to update product isActive', err);
        alert('Failed to update product. Please try again later');
        setIsActive(!updatedIsActive);
      });
  };

  return (
    <Checkbox
      checked={isActive}
      onChange={handleIsActiveChange}
      color="primary"
      disabled={props.disabled}
    />
  );
};

/** Filter groups for "Active" and "Promoted" */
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

const promotedFilterGroup: FilterGroup = {
  name: 'Promotions',
  filters: [
    {
      field: 'isPromoted',
      value: true,
      title: 'Promoted Products',
    },
  ],
};

export const productTableFilters: FilterGroup[] = [
  promotedFilterGroup,
  activeFilterGroup,
];
