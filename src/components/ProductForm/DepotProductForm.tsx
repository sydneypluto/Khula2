import {
  IFarmInputProduct,
  IFarmInputProductDepotInfo,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {Controller, useForm} from 'react-hook-form';
import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  FormControlLabel,
  TextField,
} from '@material-ui/core';
import {Alert, Autocomplete} from '@material-ui/lab';

export function DepotProductForm(props: {
  user: ISupplierUserProfile;
  product: IFarmInputProduct;
  productDepotInfo: IFarmInputProductDepotInfo;
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (productDepotInfo: any) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
}) {
  const {isLoading} = props;

  // todo submission should be depot info
  // todo handle province fetch and api send
  type Submission = IFarmInputProductDepotInfo & {provinces: string[]};
  const {handleSubmit, control} = useForm<Submission>({
    defaultValues: props.productDepotInfo,
  });

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(props.onSubmit)}>
          <Box mb={1}>
            <Alert severity="info">
              Editing product information for depot:{' '}
              {props.product?.depotInfo?.depot.name}
            </Alert>
          </Box>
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
            name="price"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Price (Optional)"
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
          />
          <Controller
            name="stockOnHand"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Stock On Hand (SOH) (Optional)"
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
          />
          <Controller
            name="minOrderQuantity"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Minimum Order Quantity (MOQ) (Optional)"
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
          />
          <Controller
            name="minFreeDeliveryQuantity"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Minimum Free Delivery Quantity (Optional)"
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
          />
          {/* todo provinces not in form state */}
          <Controller
            name="provinces"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <Autocomplete
                multiple
                options={PROVINCES}
                freeSolo
                renderTags={(value: string[], getTagProps) =>
                  value.map((option: string, index: number) => (
                    <Chip
                      key={index}
                      variant="outlined"
                      label={option}
                      {...getTagProps({index})}
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="outlined"
                    label="Provincial Restriction (Optional)"
                  />
                )}
              />
            )}
          />
          <div className="btns row" style={{marginTop: '1rem'}}>
            {props.cancelButtonTitle && (
              <Button
                className={'secondary-btn'}
                variant="outlined"
                disabled={props.isLoading}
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
              disabled={props.isLoading}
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

const PROVINCES = [
  'Western Cape',
  'Eastern Cape',
  'Northern Cape',
  'Limpopo',
  'North West',
  'Mpumalanga',
  'Gauteng',
];
