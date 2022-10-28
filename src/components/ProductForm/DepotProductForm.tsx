import {
  FarmInputProductDepotInfoInput,
  IDepot,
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
  Grid,
  Paper,
  TextField,
  Typography,
} from '@material-ui/core';
import {Alert} from '@material-ui/lab';

export function DepotProductForm(props: {
  user: ISupplierUserProfile;
  productId: string;
  depots: IDepot[];
  productsDepotInfo: IFarmInputProductDepotInfo[];
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (productDepotInfo: FarmInputProductDepotInfoInput[]) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  smallWidth?: boolean;
  readonly?: boolean;
}) {
  const {isLoading} = props;

  const getDefaultValues = () => {
    // if only editing for one depot, return depot values
    if (props.depots?.length === 1) return props.productsDepotInfo[0];

    // if some of the depots selected have no info, return empty form
    if (props.depots.length !== props.productsDepotInfo.length)
      return {isActive: true};

    // else check field by field to determine default values

    const allValuesEqual = (field: string, value: any) => {
      // @ts-ignore
      return props.productsDepotInfo.every((item) => item[field] === value);
    };

    const getDefaultValueAtField = (field: string) => {
      const firstItem = props.productsDepotInfo?.[0];
      // @ts-ignore
      return allValuesEqual(field, firstItem?.[field])
        ? // @ts-ignore
          firstItem?.[field]
        : undefined;
    };

    return {
      isActive: getDefaultValueAtField('isActive'),
      stockOnHand: getDefaultValueAtField('stockOnHand'),
      minOrderQuantityFreeDelivery: getDefaultValueAtField(
        'minOrderQuantityFreeDelivery',
      ),
      minOrderQuantity: getDefaultValueAtField('minOrderQuantity'),
      price: getDefaultValueAtField('price'),
    };
  };

  const {handleSubmit, control} = useForm<FarmInputProductDepotInfoInput>({
    defaultValues: getDefaultValues(),
  });

  const onSubmit = (input: FarmInputProductDepotInfoInput) => {
    const updates: FarmInputProductDepotInfoInput[] = props.depots.map(
      (depot) => ({
        isActive: input.isActive,
        stockOnHand: input.stockOnHand,
        minOrderQuantityFreeDelivery: input.minOrderQuantityFreeDelivery,
        minOrderQuantity: input.minOrderQuantity,
        price: input.price,
        depotId: depot.id.toString(),
        productId: props.productId,
      }),
    );
    props.onSubmit(updates);
  };

  return (
    <div className="generic-form-container depot-product-form">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Box mb={3}>
            <Alert severity="info">
              Editing product information for depots: <br />
            </Alert>
            <Paper variant="outlined" className="chip-container">
              <Grid container spacing={1}>
                {props.depots.map((depot) => (
                  <Grid item key={depot.id}>
                    <Chip label={depot.name} size="medium" />
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Box>
          <Grid container spacing={2} className="form-section">
            <Grid item xs={12}>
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
                        disabled={props.readonly || props.isLoading}
                      />
                    }
                    label="Active"
                  />
                )}
              />
            </Grid>
          </Grid>
          <Grid container spacing={2} className="form-section">
            <Grid item sm={12}>
              <Typography variant={'subtitle2'} gutterBottom>
                Depot Price
              </Typography>
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              <Controller
                name="price"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Price"
                    variant="outlined"
                    fullWidth
                    type="number"
                    InputProps={{inputProps: {min: 0.01, step: 0.01}}}
                    value={value}
                    onChange={(value) =>
                      onChange(parseFloat(value.target.value))
                    }
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || isLoading}
                  />
                )}
                rules={{
                  required: 'Price required',
                }}
              />
            </Grid>
          </Grid>
          <Grid container spacing={2} className="form-section">
            <Grid item sm={12}>
              <Typography variant={'subtitle2'} gutterBottom>
                Stock
              </Typography>
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              <Controller
                name="stockOnHand"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Stock On Hand (SOH) (Optional)"
                    variant="outlined"
                    fullWidth
                    type="number"
                    InputProps={{inputProps: {min: 0.01, step: 0.01}}}
                    value={value}
                    onChange={(value) =>
                      onChange(parseFloat(value.target.value))
                    }
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || isLoading}
                  />
                )}
              />
            </Grid>
          </Grid>
          <Grid container spacing={2} className="form-section">
            <Grid item sm={12}>
              <Typography variant={'subtitle2'} gutterBottom>
                Delivery Details
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="minOrderQuantity"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Minimum Order Quantity (MOQ) (Optional)"
                    variant="outlined"
                    fullWidth
                    type="number"
                    InputProps={{inputProps: {min: 0.01, step: 0.01}}}
                    value={value}
                    onChange={(value) =>
                      onChange(parseFloat(value.target.value))
                    }
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || isLoading}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="minOrderQuantityFreeDelivery"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Minimum Free Delivery Quantity (Optional)"
                    variant="outlined"
                    fullWidth
                    type="number"
                    InputProps={{inputProps: {min: 0.01, step: 0.01}}}
                    value={value}
                    onChange={(value) =>
                      onChange(parseFloat(value.target.value))
                    }
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || isLoading}
                  />
                )}
              />
            </Grid>
          </Grid>
          {!props.readonly && (
            <div className="btns row" style={{marginTop: '1rem'}}>
              {props.cancelButtonTitle && (
                <Button
                  className={'secondary-btn'}
                  variant="outlined"
                  disabled={props.isLoading}
                  onClick={props.onCancel}
                  disableElevation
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
                disableElevation
              >
                {props.isLoading ? (
                  <CircularProgress color={'primary'} size={24} thickness={6} />
                ) : (
                  props.submitButtonTitle
                )}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
