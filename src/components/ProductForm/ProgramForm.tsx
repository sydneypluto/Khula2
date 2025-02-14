import {IFarmer, IFarmInputProgramInput, IProduce} from 'constants/interfaces';
import {Controller, useForm} from 'react-hook-form';
import React, {useCallback, useEffect, useState} from 'react';
import {
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  TextField,
} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {Skeleton} from '@material-ui/lab';
import {apiGetFarmer, apiSearchFarmers} from 'constants/Api';
import {
  FarmerList,
  FarmerSearch,
} from 'screens/Dashboard/Quotes/QuoteCreate/QuoteCreate';

export function ProgramForm(props: {
  program?: IFarmInputProgramInput;
  isLoadingProduce: boolean;
  allProduce: IProduce[];
  isLoadingProgramTypes: boolean;
  programTypes: string[];
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (product: IFarmInputProgramInput) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  smallWidth?: boolean;
  readonly?: boolean;
}) {
  const {
    isLoading,
    isLoadingProduce,
    allProduce,
    isLoadingProgramTypes,
    programTypes,
  } = props;

  const [farmerSearchTerm, setFarmerSearchTerm] = useState('');
  const [isLoadingFarmers, setIsLoadingFarmers] = useState(false);
  const [farmers, setFarmers] = useState<IFarmer[]>([]);
  const [selectedFarmer, setSelectedFarmer] = useState<IFarmer>();

  type Submission = IFarmInputProgramInput;
  const {handleSubmit, control, setValue} = useForm<Submission>({
    defaultValues: {
      id: props.program?.id,
      active:
        props.program?.active === undefined ? true : props.program?.active,
      farmerId: props.program?.farmerId,
      farmerEmail: props.program?.farmerEmail,
      produceId: props.program?.produceId,
      type: props.program?.type,
      status: props.program?.status,
      hectares: props.program?.hectares,
    },
  });

  useEffect(() => {
    if (!props.program?.farmerEmail) {
      setSelectedFarmer(undefined);
      return;
    }
    setIsLoadingFarmers(true);
    apiGetFarmer(props.program.farmerEmail)
      .then(setSelectedFarmer)
      .catch((err) => {
        alert('Error loading farmer. Please try again later');
        console.error(err);
      })
      .finally(() => setIsLoadingFarmers(false));
  }, [props.program?.farmerEmail]);

  const onSubmit = (submission: Submission) => {
    props.onSubmit({
      ...submission,
      hectares: parseFloat(submission.hectares as any),
    });
  };

  const loadFarmers = useCallback(() => {
    setIsLoadingFarmers(true);
    apiSearchFarmers(farmerSearchTerm)
      .then(setFarmers)
      .catch((error) => {
        alert('Error loading farmers. Please try again later');
        console.error(error);
      })
      .then(() => setIsLoadingFarmers(false));
  }, [farmerSearchTerm]);

  // debounced search
  useEffect(() => {
    if (farmerSearchTerm.length) {
      setIsLoadingFarmers(true);
      const timeout = setTimeout(loadFarmers, 1000);
      return () => clearTimeout(timeout);
    }
  }, [farmerSearchTerm, loadFarmers]);

  const handleFarmerSelect = (farmer: IFarmer) => {
    setSelectedFarmer(farmer);
    setValue('farmerId', farmer.id.toString());
    setValue('farmerEmail', farmer.email);
  };

  const handleFarmerDeselect = (farmer: IFarmer) => {
    setSelectedFarmer(undefined);
  };

  const findProduce = (id: any) => {
    return allProduce?.find((produce) => produce.id === id);
  };

  return (
    <div className="generic-form-container add-program">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2} className="form-section">
            <Grid item xs={12}>
              <Controller
                name="farmerId"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <FormControl component="fieldset" error={!!error} fullWidth>
                    {!selectedFarmer && (
                      <FarmerSearch
                        onSearchTermChange={setFarmerSearchTerm}
                        isLoading={isLoadingFarmers}
                      />
                    )}
                    {(!!selectedFarmer ||
                      (!!farmerSearchTerm.length && !isLoadingFarmers)) && (
                      <FarmerList
                        farmers={selectedFarmer ? [selectedFarmer] : farmers}
                        isSelected={!!selectedFarmer}
                        onFarmerSelect={handleFarmerSelect}
                        onFarmerDeselect={handleFarmerDeselect}
                      />
                    )}
                    <FormHelperText>{error?.message || null}</FormHelperText>
                  </FormControl>
                )}
                rules={{
                  required: 'Farmer required',
                }}
              />
            </Grid>
            <Grid item xs={12}>
              {isLoadingProduce && (
                <Skeleton variant="rect" height={54} className="input" />
              )}
              {!isLoadingProduce && (
                <Controller
                  name="produceId"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      id="produce"
                      options={allProduce || []}
                      disabled={props.readonly || isLoadingProduce || isLoading}
                      getOptionLabel={(produce: IProduce) => produce.name}
                      size="small"
                      value={findProduce(value)}
                      onChange={(event, produce) => {
                        onChange(produce?.id);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          className="input"
                          label="Crop"
                          variant="outlined"
                          fullWidth
                          error={!!error}
                          helperText={error ? error.message : null}
                          disabled={
                            props.readonly || isLoadingProduce || isLoading
                          }
                          size="medium"
                        />
                      )}
                    />
                  )}
                  rules={{
                    required: 'Crop required',
                  }}
                />
              )}
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              {isLoadingProgramTypes && (
                <Skeleton variant="rect" height={54} className="input" />
              )}
              {!isLoadingProgramTypes && (
                <Controller
                  name="type"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      id="type"
                      options={programTypes || []}
                      disabled={
                        props.readonly || isLoadingProgramTypes || isLoading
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
                          label="Type"
                          variant="outlined"
                          fullWidth
                          error={!!error}
                          helperText={error ? error.message : null}
                          disabled={
                            props.readonly || isLoadingProgramTypes || isLoading
                          }
                          size="medium"
                        />
                      )}
                    />
                  )}
                  rules={{
                    required: 'Type required',
                  }}
                />
              )}
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              <Controller
                name="hectares"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Hectares"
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
                  required: 'Hectares required',
                  validate: (value) =>
                    !isNaN(value!) ||
                    parseFloat(value as any) > 0 ||
                    'Hectares should be a positive number',
                }}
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
                    disabled={
                      props.isLoading ||
                      isLoadingProduce ||
                      isLoadingProgramTypes
                    }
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
                  disabled={
                    props.isLoading || isLoadingProduce || isLoadingProgramTypes
                  }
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
