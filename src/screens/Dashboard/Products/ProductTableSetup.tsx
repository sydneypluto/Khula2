import {
  ActiveFilterState,
  FilterGroup,
  HeaderConfig,
  Row,
} from 'components/Table/KhulaSupplierTable';
import {
  IFarmInputProduct,
  IFarmInputProductInput,
  IFarmInputProductSubSubCategory,
} from 'constants/interfaces';
import React, {useState} from 'react';
import {
  Badge,
  Box,
  Button,
  Checkbox,
  IconButton,
  Tooltip,
} from '@material-ui/core';
import {_NumberWithSpaces} from 'constants/index';
import EditIcon from '@material-ui/icons/Edit';
import CheckIcon from '@material-ui/icons/Check';
import CloseIcon from '@material-ui/icons/Close';
import {apiUpdateInputProduct} from 'constants/Api';
import {reduxUpdateProduct} from 'appredux/actions';

export const defaultProductTableHeaders = (args: {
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
    title: 'Retail Price',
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

export const depotProductTableHeaders = (args: {
  showDepotName: boolean;
}): HeaderConfig[] => [
  {
    field: 'idFormatted',
    title: 'Product',
    sortField: 'id',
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
  ...(args.showDepotName
    ? [
        {
          field: 'depotName',
          title: 'Depot',
          isSortable: true,
          sortField: 'depotName',
          isSearchable: true,
          searchField: 'depotName',
          isRightAligned: false,
        },
      ]
    : []),
  {
    field: 'depotPriceFormatted',
    title: 'Depot Price',
    isSortable: true,
    sortField: 'depotPrice',
    isSearchable: false,
    isRightAligned: true,
  },
  {
    field: 'minOrderQuantity',
    title: 'MOQ',
    isSortable: true,
    sortField: 'minOrderQuantity',
    isSearchable: false,
    isRightAligned: true,
  },
  {
    field: 'stockOnHand',
    title: 'SOH',
    isSortable: true,
    sortField: 'stockOnHand',
    isSearchable: false,
    isRightAligned: true,
  },
  {
    field: 'minFreeShippingQuantity',
    title: 'Free Shipping QTY',
    isSortable: true,
    sortField: 'minFreeShippingQuantity',
    isSearchable: false,
    isRightAligned: true,
  },
  // {
  //   field: 'isDepotActiveFormatted',
  //   title: 'Active',
  //   isSortable: true,
  //   sortField: 'isDepotActive',
  //   isSearchable: false,
  //   isCenterAligned: true,
  // },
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
  subSubCategories: IFarmInputProductSubSubCategory[],
  onEdit: (product: IFarmInputProduct) => any,
  onPromote: (product: IFarmInputProduct) => any,
  onCancelPromotion: (product: IFarmInputProduct) => any,
  canWrite: boolean,
): Row[] =>
  products.map((product) => ({
    ...product,
    idFormatted: product.depotInfo
      ? `${product.id}-${product.depotInfo.depotId}`
      : product.id,
    subCategoryName:
      subSubCategories.find((category) => category.id === product.subCategoryId)
        ?.name || '',
    priceFormatted: (
      <ProductPrice
        retailPrice={product.price}
        promotedPrice={product.promotedPrice}
      />
    ),
    isActiveFormatted: product.isActive ? <CheckIcon /> : <CloseIcon />,
    productIsActiveCheckbox: (
      <ProductIsActiveCheckbox product={product} disabled={!canWrite} />
    ),
    depotName: product.depotInfo?.depot.name || '',
    depotPrice: product.depotInfo?.price,
    depotPriceFormatted: product.depotInfo?.price
      ? 'R ' + _NumberWithSpaces(product.depotInfo.price)
      : '',
    stockOnHand: product.depotInfo?.stockOnHand || '',
    minOrderQuantity: product.depotInfo?.minOrderQuantity || '',
    minFreeShippingQuantity:
      product.depotInfo?.minOrderQuantityFreeDelivery || '',
    isDepotActiveFormatted: product.depotInfo?.isActive ? (
      <CheckIcon />
    ) : (
      <CloseIcon />
    ),
    isInDepot: !!product.depotInfo?.price,
    isInAllProducts: true,
    isPromoted: !!product.promotedPrice,
    promotionActions: (
      <PromotionActions
        isPromoted={!!product.promotedPrice}
        onPromote={() => onPromote(product)}
        onCancel={() => onCancelPromotion(product)}
      />
    ),
    actions: <ProductRowIcons onEdit={() => onEdit(product)} />,
  }));

function ProductPrice(props: {retailPrice: number; promotedPrice?: number}) {
  const discount = !props.promotedPrice
    ? 0
    : props.retailPrice - props.promotedPrice;
  const discountPercentage =
    (-(discount / props.retailPrice) * 100).toFixed(0) + '%';
  return (
    <div>
      <Badge
        className={'discount-badge'}
        invisible={!discount}
        badgeContent={discountPercentage}
      >
        R {_NumberWithSpaces(props.promotedPrice || props.retailPrice)}
      </Badge>
    </div>
  );
}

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

function PromotionActions(props: {
  isPromoted: boolean;
  onPromote: VoidFunction;
  onCancel: VoidFunction;
}) {
  return (
    <Box display="flex" flexDirection="row" justifyContent="center">
      {!props.isPromoted && (
        <Button
          className={'promote-button'}
          size="small"
          onClick={props.onPromote}
          variant={'contained'}
          disableElevation
        >
          Promote
        </Button>
      )}
      {props.isPromoted && (
        <Button
          className={'cancel-button'}
          size="small"
          onClick={props.onCancel}
          variant={'contained'}
          disableElevation
        >
          Cancel
        </Button>
      )}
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

const promotedFilterGroup: FilterGroup = {
  name: 'Promotions',
  filters: [
    {
      field: 'isInAllProducts',
      value: true,
      title: 'All Products',
    },
    {
      field: 'isPromoted',
      value: true,
      title: 'Promoted Products',
    },
  ],
};

const productsViewFilterGroup: FilterGroup = {
  name: 'View',
  filters: [
    {
      field: 'isInAllProducts',
      value: true,
      title: 'All Products',
    },
    {
      field: 'isInDepot',
      value: true,
      title: 'Depot Products',
    },
  ],
};

export const productTableFilters = (args: {
  showProductViewFilter: boolean;
}): FilterGroup[] => [
  activeFilterGroup,
  ...(args.showProductViewFilter
    ? [productsViewFilterGroup]
    : [promotedFilterGroup]),
];

export const getDefaultFilters = (args: {
  showProductViewFilter: boolean;
}): ActiveFilterState[] => {
  return [
    // {
    //   filterGroupId: activeFilterGroup.name,
    //   filterIndex: 0, // is active
    // },
    ...(args.showProductViewFilter
      ? [
          {
            filterGroupId: productsViewFilterGroup.name,
            filterIndex: 0, // all products show by default
          },
        ]
      : []),
  ];
};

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
      color={'primary'}
      disabled={props.disabled}
    />
  );
};
