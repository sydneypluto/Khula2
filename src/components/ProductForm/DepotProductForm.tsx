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
  Grid,
  Paper,
  TextField,
  Typography,
} from '@material-ui/core';
import {Alert, Skeleton} from '@material-ui/lab';

export function DepotProductForm(props: {
  user: ISupplierUserProfile;
  product: IFarmInputProduct;
  isLoadingProductsDepotInfo: boolean;
  productsDepotInfo: IFarmInputProductDepotInfo[];
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (productDepotInfo: any) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  smallWidth?: boolean;
}) {
  const {isLoading} = props;

  // todo submission should be depot info
  type Submission = IFarmInputProductDepotInfo;
  const {handleSubmit, control} = useForm<Submission>({
    defaultValues:
      props.productsDepotInfo?.length === 1
        ? props.productsDepotInfo[0]
        : undefined,
  });

  return (
    <div className="generic-form-container depot-product-form">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(props.onSubmit)}>
          <Box mb={1}>
            {props.isLoadingProductsDepotInfo && (
              <Skeleton variant={'rect'} height={100} />
            )}
            {!props.isLoadingProductsDepotInfo && (
              <>
                <Alert severity="info">
                  Editing product information for depots: <br />
                </Alert>
                <Paper variant="outlined" className="chip-container">
                  <Grid container spacing={1}>
                    {props.productsDepotInfo.map((depotInfo) => (
                      <Grid item key={depotInfo.depotId}>
                        <Chip label={depotInfo.depot.name} size="medium" />
                      </Grid>
                    ))}
                  </Grid>
                </Paper>
              </>
            )}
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
                Price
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
                    disabled={isLoading}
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
                    disabled={isLoading}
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
                    disabled={isLoading}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="minFreeDeliveryQuantity"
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
                    disabled={isLoading}
                  />
                )}
              />
            </Grid>
          </Grid>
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
