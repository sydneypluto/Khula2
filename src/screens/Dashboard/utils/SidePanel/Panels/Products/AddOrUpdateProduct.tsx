import React, {useEffect, useState} from 'react';
import {Button} from '@material-ui/core';
import {
  reduxAddProduct,
  reduxToggleSidePanel,
  reduxUpdateProduct,
  reduxUpdateProductDepotInfo,
} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {
  FarmInputProductDepotInfoInput,
  IDepot,
  IFarmInputProduct,
  IFarmInputProductDepotInfo,
  IFarmInputProductInput,
  IFarmInputProductSubCategory,
  IFarmInputProductSubSubCategory,
  IProvince,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {
  apiGetAdminAllDepots,
  apiGetInputProduct,
  apiGetInputProductSubCategories,
  apiGetInputProductSubSubCategories,
  apiGetProductDepotInfo,
  apiGetProvinces,
  apiSaveProductDepotInfo,
  apiUpdateInputProduct,
} from 'constants/Api';
import {ProductForm} from 'components/ProductForm/ProductForm';
import {DepotProductForm} from 'components/ProductForm/DepotProductForm';
import {Skeleton} from '@material-ui/lab';
import {PermissionsService} from 'services/PermissionsService';
import {SupplierUserPermissions} from 'constants/index';

export default function AddOrUpdateProduct(props: {
  user: ISupplierUserProfile;
  product?: IFarmInputProduct;
  depotIds?: string[];
}) {
  const [product, setProduct] = useState<IFarmInputProduct>();
  const [isLoadingProductDetail, setIsLoadingProductDetail] = useState(false);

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
  const [depots, setDepots] = useState<IDepot[]>([]);
  const [isLoadingProvinces, setIsLoadingProvinces] = useState(false);
  const [provinces, setProvinces] = useState<IProvince[]>([]);

  const isAdding = !props.product;
  const isDepotSpecific = !!props.depotIds?.length;
  // const isUpdating = !isAdding;

  useEffect(() => {
    if (!props.product) return;
    if (isDepotSpecific) return;
    setIsLoadingProductDetail(true);
    apiGetInputProduct(props.product.id.toString())
      .then(setProduct)
      .catch((err) => {
        alert('Failed to load product at the moment. Please try again later');
        console.error('Failed to load product detail', err);
      })
      .finally(() => setIsLoadingProductDetail(false));
  }, [props.product?.id]);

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

  // todo should fetch provinces globally
  useEffect(() => {
    if (isDepotSpecific) return;
    setIsLoadingProvinces(true);
    apiGetProvinces()
      .then(setProvinces)
      .catch((err) => {
        alert('Failed to load provinces at the moment. Please try again later');
        console.error('Failed to load provinces', err);
      })
      .finally(() => setIsLoadingProvinces(false));
  }, []);

  useEffect(() => {
    if (!isDepotSpecific || !props.product) return;
    setIsLoadingDepotInfo(true);

    apiGetProductDepotInfo({
      productIds: [props.product.id.toString()],
      depotIds: props.depotIds,
    })
      .then(setProductDepotInfo)
      .then(() => apiGetAdminAllDepots(props.depotIds))
      .then(setDepots)
      .catch((err) => {
        alert('Error loading depot information. Please try again later');
        console.error(err);
        setProductDepotInfo([]);
      })
      .finally(() => setIsLoadingDepotInfo(false));
  }, [props.product?.id, props.depotIds]);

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
    if (!canWriteProduct) return;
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
      provincialRestrictions: submission.provincialRestrictions,
      lengthCm: submission.lengthCm,
      widthCm: submission.widthCm,
      heightCm: submission.heightCm,
      weightKg: submission.weightKg,
      description: submission.description,
    };
    apiUpdateInputProduct(product)
      .then((productUpdate) => {
        isAdding
          ? reduxAddProduct(productUpdate)
          : reduxUpdateProduct(productUpdate);
        setHasSuccessfullyUpdated(true);
      })
      .catch((err) => {
        alert('Failed to update product at the moment. Please try again later');
        console.error('Failed to update product', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const onSubmitProductDepotInfo = (
    productDepotInfoInput: FarmInputProductDepotInfoInput[],
  ) => {
    setIsLoading(true);
    apiSaveProductDepotInfo(productDepotInfoInput)
      .then(async () => {
        const ids = productDepotInfo.map((item) => item.id);
        const updates = await apiGetProductDepotInfo({ids});
        reduxUpdateProductDepotInfo(updates);
      })
      .then(() => setHasSuccessfullyUpdated(true))
      .finally(() => setIsLoading(false));
  };

  const permissions = new PermissionsService(props.user);
  const canWriteProduct = permissions.hasPermission(
    SupplierUserPermissions.PRODUCT_WRITE,
  );
  const canWriteDepotProduct = permissions.hasPermission(
    SupplierUserPermissions.DEPOT_PRODUCT_WRITE,
  );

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
                onClick={() => reduxToggleSidePanel(false, null)}
              >
                View Products
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  const LoadingForm = () => (
    <div className="form">
      <Skeleton variant={'rect'} height={600} />
    </div>
  );

  if (isLoadingProductDetail) return <LoadingForm />;

  if (isDepotSpecific)
    return isLoadingDepotInfo ? (
      <LoadingForm />
    ) : (
      <DepotProductForm
        user={props.user}
        productId={props.product!.id.toString()}
        depots={depots}
        productsDepotInfo={productDepotInfo}
        isLoading={isLoading}
        submitButtonTitle={props.product ? 'Update Product' : 'Add Product'}
        onSubmit={onSubmitProductDepotInfo}
        cancelButtonTitle={'Cancel'}
        onCancel={() => reduxToggleSidePanel(false)}
        readonly={!canWriteDepotProduct}
      />
    );

  return (
    <ProductForm
      user={props.user}
      product={product}
      subCategories={subCategories}
      subSubCategories={subSubCategories}
      isLoading={isLoading}
      isLoadingCategories={isLoadingCategories}
      isLoadingProvinces={isLoadingProvinces}
      provinces={provinces}
      submitButtonTitle={props.product ? 'Update' : 'Add'}
      onSubmit={onSubmitProduct}
      cancelButtonTitle={'Cancel'}
      onCancel={() => reduxToggleSidePanel(false)}
      readonly={!canWriteProduct}
    />
  );
}
