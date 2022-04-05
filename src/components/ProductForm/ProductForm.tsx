import {
  IFarmInputProduct,
  IFarmInputProductInput,
  IFarmInputProductSubCategory,
  IFarmInputProductSubSubCategory,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {Controller, useForm} from 'react-hook-form';
import React, {useState} from 'react';
import {apiUploadFile} from 'constants/Api';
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
import IconButton from '@material-ui/core/IconButton';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {Skeleton} from '@material-ui/lab';
import OpenInNewIcon from '@material-ui/icons/OpenInNew';
import PublishIcon from '@material-ui/icons/Publish';

const DEFAULT_MEASUREMENTS = ['L', 'KG', 'EA', 'KL', 'PER', 'AE'];

export function ProductForm(props: {
  user: ISupplierUserProfile;
  product?: IFarmInputProduct;
  subCategories: IFarmInputProductSubCategory[];
  subSubCategories: IFarmInputProductSubSubCategory[];
  isLoading: boolean;
  isLoadingCategories: boolean;
  submitButtonTitle: string;
  onSubmit: (product: IFarmInputProductInput) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
}) {
  const {
    isLoading,
    isLoadingCategories,
    subCategories,
    subSubCategories,
  } = props;

  type Submission = IFarmInputProductInput & {};
  const {handleSubmit, control, setValue} = useForm<Submission>({
    defaultValues: {
      ...props?.product,
      mainInputSupplierId: props.user.mainSupplier?.id,
      brandSupplierId: props.user.brand?.id,
    },
  });

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingLabel, setIsUploadingLabel] = useState(false);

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

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(props.onSubmit)}>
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
                InputProps={{inputProps: {min: 0.01, step: 0.01}}}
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
          {isLoadingCategories && (
            <Skeleton variant="rect" height={54} className="input" />
          )}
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
            {props.cancelButtonTitle && (
              <Button
                className={'secondary-btn'}
                variant="outlined"
                disabled={props.isLoading || props.isLoadingCategories}
                onClick={props.onCancel}
              >
                {props.cancelButtonTitle}
              </Button>
            )}
            <Button
              className={'primary-btn'}
              type="submit"
              variant="outlined"
              color="primary"
              disabled={props.isLoading || props.isLoadingCategories}
            >
              {props.isLoading ? (
                <CircularProgress color={'primary'} size={24} thickness={6} />
              ) : (
                props.submitButtonTitle
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
