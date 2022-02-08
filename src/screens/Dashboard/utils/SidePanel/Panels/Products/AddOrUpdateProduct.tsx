import React, {useEffect, useState} from 'react';
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  TextField,
} from '@material-ui/core';
import {NavigationService} from 'services/index';
import {Controller, useForm} from 'react-hook-form';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {
  IFarmInputProduct,
  IFarmInputProductSubCategory,
  IFarmInputProductSubSubCategory,
  ISupplierUserProfile,
} from 'constants/interfaces';
import IconButton from '@material-ui/core/IconButton';
import {
  apiGetInputProductSubCategories,
  apiGetInputProductSubSubCategories,
  apiUploadFile,
} from 'constants/Api';
import Autocomplete from '@material-ui/lab/Autocomplete';

type ProductInput = {
  name: string;
  price: number;
  category: string; // sub_category.code
  stockCode: string;
  size: number;
  measurement: string; // no predefined set of options
  productType: string; // no idea what this is. db lists A, B, C etc. Set empty string
  image?: string;
  activeIngredient?: string;
  tradeName?: string;
  labelLink?: string; // todo include label link doc. Set as empty string for now
  subCategoryId?: string | number; // input_sub_sub_category.id
  subCategoryName?: string; // input_sub_sub_category.name
};

const DEFAULT_MEASUREMENTS = ['L', 'KG', 'EA', 'KL', 'PER', 'AE'];

export default function AddOrUpdateProduct(props: {
  user: ISupplierUserProfile;
  product?: IFarmInputProduct;
}) {
  type Submission = ProductInput & {
    subSubCategory: IFarmInputProductSubSubCategory;
  };
  const {handleSubmit, control, reset} = useForm<Submission>({
    defaultValues: props?.product,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [subCategories, setSubCategories] = useState<
    IFarmInputProductSubCategory[]
  >();
  const [subSubCategories, setSubSubCategories] = useState<
    IFarmInputProductSubSubCategory[]
  >();

  const isAdding = !props.product;
  const isUpdating = !isAdding;

  // todo should fetch product categories globally
  useEffect(() => {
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

  const sortSubSubCategories = (
    a: IFarmInputProductSubSubCategory,
    b: IFarmInputProductSubSubCategory,
  ) => {
    // sort by subCategoryId then name
    const sort1 = a.subCategoryId.localeCompare(b.subCategoryId);
    if (sort1 != 0) return sort1;
    return a.name.localeCompare(b.name);
  };

  const onSubmit = (submission: Submission) => {
    setIsLoading(true);
    const product: ProductInput = {
      name: submission.name,
      price: submission.price,
      category: findSubCategory(submission.subSubCategory.subCategoryId)?.code!,
      stockCode: submission.stockCode,
      size: submission.size,
      measurement: submission.measurement,
      productType: submission.productType || '',
      image: submission.image,
      activeIngredient: submission.activeIngredient,
      tradeName: submission.tradeName,
      labelLink: submission.labelLink || '',
      subCategoryId: submission.subSubCategory.id,
      subCategoryName: submission.subSubCategory.name,
    };
    new Promise((resolve) => setTimeout(resolve, 2000))
      .then(() => isAdding && console.log('adding product'))
      .then(() => isUpdating && console.log('updating product'))
      .then(() => console.log({product}))
      .then(() => setHasSuccessfullyUpdated(true))
      .catch((err) => {
        alert('Failed to update product at the moment. Please try again later');
        console.error('Failed to update product', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const uploadImage = (event: any) => {
    const image = event?.target?.files?.[0];
    if (!image) return;

    const fileExtension = image.name.split('.').pop()?.substr(0, 4);
    const fileKey = `${new Date().getTime()}_${
      props.user.userId
    }_product_.${fileExtension}`;

    setIsUploadingImage(true);
    return apiUploadFile(image, fileKey)
      .catch((error) => {
        alert('Error uploading image. Please try again later');
        console.error(error);
        throw error;
      })
      .finally(() => setIsUploadingImage(false));
  };

  const findSubCategory = (id: string) => {
    return subCategories?.find((category) => category.id === id);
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
              {isAdding && (
                <Button
                  className="primary-btn alt-button"
                  type="submit"
                  variant="outlined"
                  disabled={isLoading}
                  onClick={() => {
                    reset();
                    setHasSuccessfullyUpdated(false);
                  }}
                >
                  Add Another Product
                </Button>
              )}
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

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="image"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <Box className="product-picture-container">
                <IconButton
                  component="label"
                  className="product-picture-upload-button"
                  size="medium"
                  disabled={isUploadingImage}
                >
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(event) => {
                      uploadImage(event)?.then(onChange);
                    }}
                  />
                  <div className="avatar-container">
                    {isUploadingImage ? (
                      <CircularProgress
                        color={'primary'}
                        size={20}
                        thickness={6}
                        className={'avatar'}
                      />
                    ) : (
                      <Avatar src={value} className={'avatar'} />
                    )}
                  </div>
                </IconButton>
              </Box>
            )}
          />
          <Controller
            name="name"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Name"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={isLoading}
              />
            )}
            rules={{
              required: 'Name required',
            }}
          />
          <Controller
            name="tradeName"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Trade Name"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={isLoading}
              />
            )}
          />
          <Controller
            name="price"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Price"
                variant="outlined"
                type="number"
                value={value}
                onChange={(value) => onChange(parseFloat(value.target.value))}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={isLoading}
              />
            )}
            rules={{
              required: 'Price required',
            }}
          />
          <Controller
            name="stockCode"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Stock Code"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={isLoading}
              />
            )}
            rules={{
              required: 'Stock Code required',
            }}
          />
          <Controller
            name="size"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Size"
                variant="outlined"
                type="number"
                value={value}
                onChange={(value) => onChange(parseFloat(value.target.value))}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={isLoading}
              />
            )}
            rules={{
              required: 'Size required',
            }}
          />
          <Controller
            name="measurement"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <Autocomplete
                id="measurements"
                disableClearable
                freeSolo
                options={DEFAULT_MEASUREMENTS}
                disabled={isLoading}
                getOptionLabel={(measurement: string) => measurement}
                size="small"
                value={value}
                onChange={(event, measurement) => onChange(measurement)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    className="input"
                    label="Measurement"
                    variant="outlined"
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={isLoading}
                    size="small"
                  />
                )}
              />
            )}
            rules={{
              required: 'Measurement required',
            }}
          />
          <Controller
            name="activeIngredient"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Active Ingredient"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={isLoading}
              />
            )}
          />
          <Controller
            name="subSubCategory"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <Autocomplete
                id="categories"
                disableClearable
                options={subSubCategories || []}
                loading={isLoadingCategories || isLoading}
                disabled={isLoading}
                getOptionLabel={(category: IFarmInputProductSubSubCategory) =>
                  category.name
                }
                groupBy={(category) =>
                  findSubCategory(category.subCategoryId)?.description || ''
                }
                size="small"
                value={value}
                onChange={(event, category) => onChange(category)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    className="input"
                    label="Category"
                    variant="outlined"
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={isLoadingCategories || isLoading}
                    size="small"
                  />
                )}
              />
            )}
            rules={{
              required: 'Category required',
            }}
          />
          <div className="btns row" style={{marginTop: '1rem'}}>
            <Button
              className={'secondary-btn'}
              variant="outlined"
              onClick={() => raTOGGLESIDEPANEL(false, null)}
            >
              Cancel
            </Button>
            <Button
              className={'primary-btn'}
              type="submit"
              variant="outlined"
              color="primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <CircularProgress color={'primary'} size={24} thickness={6} />
              ) : isAdding ? (
                'Add Product'
              ) : (
                'Update Product'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
