import {ISupplierCompanyPermissionsInput} from 'constants/interfaces';
import {Controller, useForm} from 'react-hook-form';
import React from 'react';
import {
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  Typography,
} from '@material-ui/core';

export function CompanyPermissionsForm(props: {
  companyPermissions?: ISupplierCompanyPermissionsInput;
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (permissions: ISupplierCompanyPermissionsInput) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  smallWidth?: boolean;
  readonly?: boolean;
}) {
  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control} = useForm<ISupplierCompanyPermissionsInput>({
    defaultValues: props?.companyPermissions,
  });

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(props.onSubmit)}>
          <Grid container spacing={2} className="form-section">
            <Grid item sm={12}>
              <Typography variant={'subtitle2'} gutterBottom>
                Company Permissions
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Controller
                name={'customers'}
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        color="primary"
                        size={'small'}
                        defaultChecked={value}
                        checked={value}
                        onChange={(event) => onChange(event.target.checked)}
                        disabled={props.readonly || props.isLoading}
                      />
                    }
                    label={
                      <Typography variant={'caption'}>Customers</Typography>
                    }
                  />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name={'products'}
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        color="primary"
                        size={'small'}
                        defaultChecked={value}
                        checked={value}
                        onChange={(event) => onChange(event.target.checked)}
                        disabled={props.readonly || props.isLoading}
                      />
                    }
                    label={
                      <Typography variant={'caption'}>Products</Typography>
                    }
                  />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name={'quotes'}
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        color="primary"
                        size={'small'}
                        defaultChecked={value}
                        checked={value}
                        onChange={(event) => onChange(event.target.checked)}
                        disabled={props.readonly || props.isLoading}
                      />
                    }
                    label={<Typography variant={'caption'}>Quotes</Typography>}
                  />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name={'orders'}
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        color="primary"
                        size={'small'}
                        defaultChecked={value}
                        checked={value}
                        onChange={(event) => onChange(event.target.checked)}
                        disabled={props.readonly || props.isLoading}
                      />
                    }
                    label={<Typography variant={'caption'}>Orders</Typography>}
                  />
                )}
              />
            </Grid>
          </Grid>
          {!props.readonly && (
            <Grid container spacing={2} style={{marginTop: '1rem'}}>
              <Grid item xs={props.smallWidth ? 12 : 6}>
                {props.cancelButtonTitle && (
                  <Button
                    className={'secondary-btn'}
                    variant="contained"
                    fullWidth
                    disableElevation
                    disabled={props.isLoading}
                    onClick={props.onCancel}
                  >
                    {props.cancelButtonTitle}
                  </Button>
                )}
              </Grid>
              <Grid item xs={props.smallWidth ? 12 : 6}>
                <Button
                  className={'primary-btn'}
                  type="submit"
                  variant="contained"
                  fullWidth
                  disableElevation
                  color="primary"
                  disabled={props.isLoading}
                >
                  {props.isLoading ? (
                    <CircularProgress
                      color={'primary'}
                      size={24}
                      thickness={6}
                    />
                  ) : (
                    props.submitButtonTitle
                  )}
                </Button>
              </Grid>
            </Grid>
          )}
        </form>
      </div>
    </div>
  );
}
