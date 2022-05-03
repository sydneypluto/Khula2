import React, {useEffect, useState} from 'react';
import {Button} from '@material-ui/core';
import {NavigationService} from 'services/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {
  IDepot,
  IFarmInputProduct,
  IFarmInputProductDepotInfo,
  IFarmInputProductInput,
  IFarmInputProductSubCategory,
  IFarmInputProductSubSubCategory,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {
  apiGetAllActiveDepots,
  apiGetInputProductSubCategories,
  apiGetInputProductSubSubCategories,
  apiGetSupplierActiveDepots,
  apiUpdateInputProduct,
} from 'constants/Api';
import {ProductForm} from 'components/ProductForm/ProductForm';
import {DepotProductForm} from 'components/ProductForm/DepotProductForm';

export default function AddOrUpdateProduct(props: {
  user: ISupplierUserProfile;
  product?: IFarmInputProduct;
  depotIds?: string[];
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [subCategories, setSubCategories] = useState<
    IFarmInputProductSubCategory[]
  >([]);
  const [subSubCategories, setSubSubCategories] = useState<
    IFarmInputProductSubSubCategory[]
  >([]);
  const [isLoadingDepotInfo, setIsLoadingDepotInfo] = useState(false);
  const [productDepotInfo, setProductDepotInfo] = useState<
    IFarmInputProductDepotInfo[]
  >([]);

  const isAdding = !props.product;
  const isDepotSpecific = !!props.depotIds?.length;
  // const isUpdating = !isAdding;

  // todo should fetch product categories globally
  useEffect(() => {
    if (isDepotSpecific) return;
    setIsLoadingCategories(true);
    apiGetInputProductSubCategories()
      .then(setSubCategories)
      .then(() => apiGetInputProductSubSubCategories())
      .then((subSubCategories) => subSubCategories.sort(sortSubSubCategories))
      .then(setSubSubCategories)
      .catch((err) => {
        alert(
          'Failed to load categories at the moment. Please try again later',
        );
        console.error('Failed to load categories', err);
      })
      .finally(() => setIsLoadingCategories(false));
  }, []);

  useEffect(() => {
    if (!isDepotSpecific) return;
    setIsLoadingDepotInfo(true);

    // todo fetch real depot info

    const depotFetchApi = props.user.isKhulaAdmin
      ? () => apiGetAllActiveDepots()
      : () => apiGetSupplierActiveDepots(props.user.mainSupplier!.id);

    depotFetchApi()
      .then((depots) => {
        const productsDepotInfo: IFarmInputProductDepotInfo[] = (
          props.depotIds || []
        )
          .map((depotId) =>
            depots.find((depot) => depot.id.toString() === depotId),
          )
          .filter((depot) => !!depot)
          .map(
            (depot?: IDepot): IFarmInputProductDepotInfo => ({
              depotId: depot!.id.toString(),
              depot: depot!,
              // price: number;
              // minOrderQuantity: number;
              // minFreeDeliveryQuantity: number;
              // stockOnHand: number;
              isActive: false,
            }),
          );
        setProductDepotInfo(productsDepotInfo);
      })
      .catch((err) => {
        alert('Error loading products. Please try again later');
        console.error(err);
        setProductDepotInfo([]);
      })
      .finally(() => setIsLoadingDepotInfo(false));
  }, []);

  const sortSubSubCategories = (
    a: IFarmInputProductSubSubCategory,
    b: IFarmInputProductSubSubCategory,
  ) => {
    // sort by subCategoryId then name
    const sort1 = a.subCategoryId.localeCompare(b.subCategoryId);
    if (sort1 != 0) return sort1;
    return a.name.localeCompare(b.name);
  };

  const onSubmitProduct = (submission: IFarmInputProductInput) => {
    setIsLoading(true);
    const product: IFarmInputProductInput = {
      ...(submission.id && {id: submission.id}),
      name: submission.name,
      price: submission.price,
      category: submission.category,
      stockCode: submission.stockCode,
      size: submission.size,
      measurement: submission.measurement,
      grade: submission.grade || '',
      image: submission.image,
      activeIngredient: submission.activeIngredient,
      tradeName: submission.tradeName,
      labelLink: submission.labelLink || '',
      subCategoryId: submission.subCategoryId,
      subCategoryName: submission.subCategoryName,
      isActive: submission.isActive,
      mainInputSupplierId: submission.mainInputSupplierId,
      brandSupplierId: submission.brandSupplierId,
    };
    apiUpdateInputProduct(product)
      .then(() => setHasSuccessfullyUpdated(true))
      .catch((err) => {
        alert('Failed to update product at the moment. Please try again later');
        console.error('Failed to update product', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const onSubmitProductDepotInfo = (
    productDepotInfo: IFarmInputProductDepotInfo,
  ) => {
    setIsLoading(true);
    // todo handle product depot info submit
    new Promise((resolve) => setTimeout(resolve, 3000))
      .then(() => setHasSuccessfullyUpdated(true))
      .finally(() => setIsLoading(false));
  };

  if (hasSuccessfullyUpdated) {
    return (
      <Route
        render={({history}) => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">
                {isAdding
                  ? 'Product added successfully'
                  : 'Product updated successfully'}
              </div>
            </div>
            <div className="btn-container">
              <Button
                className="primary-btn"
                type="submit"
                variant="outlined"
                color="primary"
                disabled={isLoading}
                onClick={() => {
                  raTOGGLESIDEPANEL(false, null);
                  NavigationService.navigate('/');
                  setTimeout(() => NavigationService.navigate('/products'), 50);
                }}
              >
                View Products
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  if (isDepotSpecific)
    return (
      <DepotProductForm
        user={props.user}
        product={props.product!}
        isLoadingProductsDepotInfo={isLoadingDepotInfo}
        productsDepotInfo={productDepotInfo}
        isLoading={isLoading}
        submitButtonTitle={props.product ? 'Update Product' : 'Add Product'}
        onSubmit={onSubmitProductDepotInfo}
        cancelButtonTitle={'Cancel'}
        onCancel={() => raTOGGLESIDEPANEL(false)}
      />
    );

  return (
    <ProductForm
      user={props.user}
      product={props.product}
      subCategories={subCategories}
      subSubCategories={subSubCategories}
      isLoading={isLoading}
      isLoadingCategories={isLoadingCategories}
      submitButtonTitle={props.product ? 'Update' : 'Add'}
      onSubmit={onSubmitProduct}
      cancelButtonTitle={'Cancel'}
      onCancel={() => raTOGGLESIDEPANEL(false)}
    />
  );
}
