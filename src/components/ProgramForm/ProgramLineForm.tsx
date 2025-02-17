import {
  IFarmInputProduct,
  IFarmInputProgramLineInput,
} from 'constants/interfaces';
import {Controller, useForm} from 'react-hook-form';
import React, {useMemo} from 'react';
import {Button, CircularProgress, Grid, TextField} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {Skeleton} from '@material-ui/lab';

export function ProgramLineForm(props: {
  programLine?: IFarmInputProgramLineInput;
  isLoadingStages: boolean;
  stages: string[];
  isLoadingProducts: boolean;
  allProducts: IFarmInputProduct[];
  isLoadingApplicationUnits: boolean;
  applicationUnits: string[];
  isLoadingApplicationTypes: boolean;
  applicationTypes: string[];
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (programLine: IFarmInputProgramLineInput) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  smallWidth?: boolean;
  readonly?: boolean;
}) {
  const {
    isLoading,
    isLoadingStages,
    stages,
    isLoadingProducts,
    allProducts,
    isLoadingApplicationUnits,
    applicationUnits,
    isLoadingApplicationTypes,
    applicationTypes,
  } = props;

  type Submission = IFarmInputProgramLineInput;
  const {handleSubmit, control, watch} = useForm<Submission>({
    defaultValues: {
      id: props.programLine?.id,
      programId: props.programLine?.programId,
      productId: props.programLine?.productId,
      when: props.programLine?.when,
      quantity: props.programLine?.quantity,
      PHI: props.programLine?.PHI,
      applicationRate: props.programLine?.applicationRate,
      applicationUnit: props.programLine?.applicationUnit,
      applicationType: props.programLine?.applicationType,
      applicationTypePerHectare: props.programLine?.applicationTypePerHectare,
      comment: props.programLine?.comment,
    },
  });

  const onSubmit = (submission: Submission) => {
    props.onSubmit({
      ...submission,
      quantity: parseFloat(submission.quantity as any),
      PHI: submission.PHI ? parseFloat(submission.PHI as any) : undefined,
      applicationRate: parseFloat(submission.applicationRate as any),
      applicationTypePerHectare: parseFloat(submission.applicationRate as any),
    });
  };

  const findProduct = (id: any) => {
    return allProducts?.find((produce) => produce.id === id);
  };

  const getApplicationTypePerHectareLabel = (applicationType?: string) => {
    switch (applicationType) {
      case 'Per Tree':
        return 'Trees Per Hectare';
      case 'Per 100ml':
        return '100ml Per Hectare';
      default:
        return 'Application Type Per Hectare';
    }
  };

  const applicationType = watch('applicationType');

  const applicationTypePerHectareLabel = useMemo(() => {
    return getApplicationTypePerHectareLabel(applicationType);
  }, [applicationType]);

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2} className="form-section">
            <Grid item xs={props.smallWidth ? 12 : 6}>
              {isLoadingStages && (
                <Skeleton variant="rect" height={54} className="input" />
              )}
              {!isLoadingStages && (
                <Controller
                  name="when"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      id="when"
                      options={stages || []}
                      disabled={props.readonly || isLoadingStages || isLoading}
                      size="small"
                      value={value}
                      onChange={(event, type) => {
                        onChange(type);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          className="input"
                          label="Stage"
                          variant="outlined"
                          fullWidth
                          error={!!error}
                          helperText={error ? error.message : null}
                          disabled={
                            props.readonly || isLoadingStages || isLoading
                          }
                          size="medium"
                        />
                      )}
                    />
                  )}
                  rules={{
                    required: 'Stage required',
                  }}
                />
              )}
            </Grid>
            <Grid item xs={12}>
              {isLoadingProducts && (
                <Skeleton variant="rect" height={54} className="input" />
              )}
              {!isLoadingProducts && (
                <Controller
                  name="productId"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      id="product"
                      options={allProducts || []}
                      disabled={
                        props.readonly || isLoadingProducts || isLoading
                      }
                      getOptionLabel={(produce: IFarmInputProduct) =>
                        produce.name
                      }
                      size="small"
                      value={findProduct(value)}
                      onChange={(event, produce) => {
                        onChange(produce?.id);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          className="input"
                          label="Product"
                          variant="outlined"
                          fullWidth
                          error={!!error}
                          helperText={error ? error.message : null}
                          disabled={
                            props.readonly || isLoadingProducts || isLoading
                          }
                          size="medium"
                        />
                      )}
                    />
                  )}
                  rules={{
                    required: 'Product required',
                  }}
                />
              )}
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              <Controller
                name="applicationRate"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Application Rate"
                    variant="outlined"
                    fullWidth
                    type="number"
                    InputProps={{inputProps: {min: 0.01, step: 0.01}}}
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || isLoading}
                  />
                )}
                rules={{
                  required: 'Application rate required',
                  validate: (value) =>
                    !isNaN(value!) ||
                    parseFloat(value as any) > 0 ||
                    'Application rate should be a positive number',
                }}
              />
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              {isLoadingApplicationUnits && (
                <Skeleton variant="rect" height={54} className="input" />
              )}
              {!isLoadingApplicationUnits && (
                <Controller
                  name="applicationUnit"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      id="applicationUnit"
                      options={applicationUnits || []}
                      disabled={
                        props.readonly || isLoadingApplicationUnits || isLoading
                      }
                      size="small"
                      value={value}
                      onChange={(event, type) => {
                        onChange(type);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          className="input"
                          label="Application Unit"
                          variant="outlined"
                          fullWidth
                          error={!!error}
                          helperText={error ? error.message : null}
                          disabled={
                            props.readonly ||
                            isLoadingApplicationUnits ||
                            isLoading
                          }
                          size="medium"
                        />
                      )}
                    />
                  )}
                  rules={{
                    required: 'Application unit required',
                  }}
                />
              )}
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              {isLoadingApplicationTypes && (
                <Skeleton variant="rect" height={54} className="input" />
              )}
              {!isLoadingApplicationTypes && (
                <Controller
                  name="applicationType"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      id="applicationType"
                      options={applicationTypes || []}
                      disabled={
                        props.readonly || isLoadingApplicationTypes || isLoading
                      }
                      size="small"
                      value={value}
                      onChange={(event, type) => {
                        onChange(type);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          className="input"
                          label="Application Type"
                          variant="outlined"
                          fullWidth
                          error={!!error}
                          helperText={error ? error.message : null}
                          disabled={
                            props.readonly ||
                            isLoadingApplicationTypes ||
                            isLoading
                          }
                          size="medium"
                        />
                      )}
                    />
                  )}
                  rules={{
                    required: 'Application type required',
                  }}
                />
              )}
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              <Controller
                name="applicationTypePerHectare"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label={applicationTypePerHectareLabel}
                    variant="outlined"
                    fullWidth
                    type="number"
                    InputProps={{inputProps: {min: 0.01, step: 0.01}}}
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || isLoading}
                  />
                )}
                rules={{
                  required: 'Required',
                  validate: (value) =>
                    !isNaN(value!) ||
                    parseFloat(value as any) > 0 ||
                    'Should be a positive number',
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="quantity"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Quantity"
                    variant="outlined"
                    fullWidth
                    type="number"
                    InputProps={{inputProps: {min: 0.01, step: 0.01}}}
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || isLoading}
                  />
                )}
                rules={{
                  required: 'Quantity required',
                  validate: (value) =>
                    !isNaN(value!) ||
                    parseFloat(value as any) > 0 ||
                    'Quantity should be a positive number',
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="comment"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Comment"
                    variant="outlined"
                    fullWidth
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || isLoading}
                  />
                )}
                // rules={{
                //   required: 'Comment required',
                // }}
              />
            </Grid>
          </Grid>
          {!props.readonly && (
            <Grid container spacing={2} style={{marginTop: '1rem'}}>
              <Grid item xs={12} sm={6}>
                {props.cancelButtonTitle && (
                  <Button
                    className={'secondary-btn'}
                    variant="contained"
                    fullWidth
                    disableElevation
                    disabled={props.isLoading || isLoadingProducts}
                    onClick={props.onCancel}
                  >
                    {props.cancelButtonTitle}
                  </Button>
                )}
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  className={'primary-btn'}
                  type="submit"
                  variant="contained"
                  fullWidth
                  disableElevation
                  color="primary"
                  disabled={props.isLoading || isLoadingProducts}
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
