import React, {useState} from 'react';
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
import {IFarmInputProduct, ISupplierUserProfile} from 'constants/interfaces';
import IconButton from '@material-ui/core/IconButton';
import {apiUploadFile} from 'constants/Api';

type ProductInput = {
  name: string;
  price: number; // todo form might pass price through as string - it does
  category: string; // todo does category come from predefined options?
  stockCode: string;
  size: number; // todo form might pass size through as string - it does
  measurement: string; // todo does measurement come from predefined options?
  productType: string; // todo what is product type?
  image?: string;
  activeIngredient?: string;
  tradeName?: string;
  labelLink?: string; // todo include label link. is it editable?
  subCategoryId: string | number; // todo include subCategoryId. pull category list
};

export default function AddOrUpdateProduct(props: {
  user: ISupplierUserProfile;
  product?: IFarmInputProduct;
}) {
  const {handleSubmit, control, reset} = useForm<ProductInput>({
    defaultValues: props?.product,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);

  const isAdding = !props.product;
  const isUpdating = !isAdding;

  const onSubmit = (product: ProductInput) => {
    setIsLoading(true);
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
                onChange={onChange}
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
            name="category"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Category"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={isLoading}
              />
            )}
            rules={{
              required: 'Category required',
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
                onChange={onChange}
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
              <TextField
                className="input"
                label="Size"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={isLoading}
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
