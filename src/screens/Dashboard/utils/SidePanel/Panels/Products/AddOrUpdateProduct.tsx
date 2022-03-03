import React, {useEffect, useState} from 'react';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  InputAdornment,
  TextField,
} from '@material-ui/core';
import {NavigationService} from 'services/index';
import {Controller, useForm} from 'react-hook-form';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {
  IFarmInputProduct,
  IFarmInputProductInput,
  IFarmInputProductSubCategory,
  IFarmInputProductSubSubCategory,
  ISupplierUserProfile,
} from 'constants/interfaces';
import IconButton from '@material-ui/core/IconButton';
import {
  apiGetInputProductSubCategories,
  apiGetInputProductSubSubCategories,
  apiUpdateInputProduct,
  apiUploadFile,
} from 'constants/Api';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {Skeleton} from '@material-ui/lab';
import OpenInNewIcon from '@material-ui/icons/OpenInNew';
import PublishIcon from '@material-ui/icons/Publish';

const DEFAULT_MEASUREMENTS = ['L', 'KG', 'EA', 'KL', 'PER', 'AE'];

export default function AddOrUpdateProduct(props: {
  user: ISupplierUserProfile;
  product?: IFarmInputProduct;
}) {
  type Submission = IFarmInputProductInput & {};
  const {handleSubmit, control, reset, setValue} = useForm<Submission>({
    defaultValues: {
      ...props?.product,
      mainInputSupplierId: props.user.mainSupplier?.id,
      brandSupplierId: props.user.brand?.id,
    },
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingLabel, setIsUploadingLabel] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [subCategories, setSubCategories] = useState<
    IFarmInputProductSubCategory[]
  >();
  const [subSubCategories, setSubSubCategories] = useState<
    IFarmInputProductSubSubCategory[]
  >();

  const isAdding = !props.product;
  // const isUpdating = !isAdding;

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
    new Promise((resolve) => setTimeout(resolve, 2000))
      .then(() => apiUpdateInputProduct(product))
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

  const uploadLabel = (event: any) => {
    const labelDoc = event?.target?.files?.[0];
    if (!labelDoc) return;

    const fileExtension = labelDoc.name.split('.').pop()?.substr(0, 4);
    const fileKey = `product-labels/${new Date().getTime()}.${fileExtension}`;

    setIsUploadingLabel(true);
    return apiUploadFile(labelDoc, fileKey)
      .catch((error) => {
        alert('Error uploading label. Please try again later');
        console.error(error);
        throw error;
      })
      .finally(() => setIsUploadingLabel(false));
  };

  const findSubCategory = (id: any) => {
    return subCategories?.find((category) => category.id === id);
  };

  const findSubSubCategory = (id: any) => {
    return subSubCategories?.find((category) => category.id === id);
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
            name="isActive"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <FormControlLabel
                control={
                  <Checkbox
                    color="primary"
                    checked={value}
                    onChange={(event) => onChange(event.target.checked)}
                  />
                }
                label="Active"
              />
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
                autoSelect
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
          {isLoadingCategories && <Skeleton variant="rect" height={54} />}
          {!isLoadingCategories && (
            <Controller
              name="subCategoryId"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <Autocomplete
                  id="categories"
                  disableClearable
                  options={subSubCategories || []}
                  disabled={isLoading}
                  getOptionLabel={(category: IFarmInputProductSubSubCategory) =>
                    category.name
                  }
                  groupBy={(category) =>
                    findSubCategory(category.subCategoryId)?.description || ''
                  }
                  size="small"
                  value={findSubSubCategory(value)}
                  onChange={(event, category) => {
                    const categoryCode = findSubCategory(category.subCategoryId)
                      ?.code!;
                    setValue('category', categoryCode);
                    setValue('subCategoryName', category.name);
                    onChange(category.id);
                  }}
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
          )}
          <Controller
            name="labelLink"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Label"
                variant="outlined"
                value={value}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={true}
                InputProps={{
                  endAdornment: (
                    <>
                      {value && (
                        <InputAdornment position="end">
                          <IconButton
                            disabled={isUploadingLabel}
                            href={value}
                            target="_blank"
                            title="Open Label Document"
                            size="small"
                          >
                            <OpenInNewIcon />
                          </IconButton>
                        </InputAdornment>
                      )}
                      <InputAdornment position="end">
                        <IconButton
                          disabled={isUploadingLabel}
                          title="Upload Label Document"
                          size="small"
                          component="label" // important for input upload to work
                        >
                          <input
                            type="file"
                            accept="application/pdf"
                            hidden
                            onChange={(event) => {
                              uploadLabel(event)?.then(onChange);
                            }}
                          />
                          {isUploadingLabel ? (
                            <CircularProgress
                              color={'primary'}
                              size={20}
                              thickness={6}
                              className={'avatar'}
                            />
                          ) : (
                            <PublishIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    </>
                  ),
                }}
              />
            )}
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
