import React, {useCallback, useEffect, useState} from 'react';
import {IFarmer, IFarmInputProgramInput, IProduce} from 'constants/interfaces';
import {Controller, useForm} from 'react-hook-form';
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
import './ProgramForm.scss';

import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faSparkles} from '@fortawesome/pro-regular-svg-icons';

/**
 * Example shape for your local FarmPolygon data (from your GraphQL schema).
 */
interface ProduceObject {
  id: number;
  name: string;
}
interface PolygonInfo {
  hectares: number;
  produce: ProduceObject;
  fieldName: string;
  variety?: string;
  plantedOn?: string;
  irrigation?: string;
  expectedYield?: number;
  // etc...
}
interface PolygonSoilData {
  dateCollected?: string;
  soilType?: string;
  pH?: number;
  p?: number;
  k?: number;
  mg?: number;
  // etc...
}
interface FarmPolygon {
  id: string;
  info: PolygonInfo;
  soilData?: PolygonSoilData;
  createdAt?: string;
  coordinates?: any[]; // or your coordinate type
}

/**
 * Extend the base IFarmInputProgramInput to also keep "fieldPolygon" data
 * so we can pass it to ProgramCreate.
 */
type Submission = IFarmInputProgramInput & {
  fieldPolygon?: FarmPolygon; // added
  produceId?: string | number;
};

export function ProgramForm(props: {
  program?: IFarmInputProgramInput;
  isLoadingProduce: boolean;
  allProduce: IProduce[];
  isLoadingProgramTypes: boolean;
  programTypes: string[];
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (
    program: IFarmInputProgramInput & {fieldPolygon?: FarmPolygon},
  ) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  smallWidth?: boolean;
  readonly?: boolean;
  handleAIClick: () => void; // AI click handler
}) {
  const {
    isLoading,
    isLoadingProduce,
    allProduce,
    isLoadingProgramTypes,
    programTypes,
  } = props;

  // Some DUMMY data to simulate getFarmPolygons
  const [farmPolygons] = useState<FarmPolygon[]>(() => [
    {
      id: 'field1',
      info: {
        fieldName: 'Field #1',
        produce: {id: 1, name: 'Maize'},
        hectares: 10,
        variety: 'SC701',
        plantedOn: '2023-01-15',
        irrigation: 'Drip',
        // New fields
        plantPopulation: 70000,
        expectedYield: 15.5,
      },
      soilData: {
        dateCollected: '2023-02-01',
        soilType: 'Loamy',
        pH: 6.1,
        p: 40,
        k: 25,
        ca: 12.0,
        mg: 5.8,
        na: 2.5,
        cations: 3.1,
        anions: 1.2,
        zn: 0.55,
        mn: 0.75,
        cu: 0.25,
        exhangableAcidity: 0.5,
      },
      createdAt: '2023-01-01T10:00:00Z',
      coordinates: [],
    },
    {
      id: 'field2',
      info: {
        fieldName: 'Field #2',
        produce: {id: 1, name: 'Potato'},
        hectares: 5,
        variety: 'Spunta',
        // New fields
        plantedOn: '2023-03-01',
        irrigation: 'Center Pivot',
        plantPopulation: 50000,
        expectedYield: 8.2,
      },
      soilData: {
        dateCollected: '2023-02-10',
        soilType: 'Sandy',
        pH: 5.5,
        p: 30,
        k: 20,
        ca: 10.5,
        mg: 4.0,
        na: 2.2,
        cations: 2.8,
        anions: 1.0,
        zn: 0.35,
        mn: 0.5,
        cu: 0.2,
        exhangableAcidity: 0.3,
      },
      createdAt: '2023-02-15T08:30:00Z',
      coordinates: [],
    },
    {
      id: 'field3',
      info: {
        fieldName: 'Field #3',
        produce: {id: 1, name: 'Celeste XL Red 1L'},
        hectares: 12,
        // New fields
        variety: 'CEL-Red',
        plantedOn: '2022-09-10',
        irrigation: 'Sprinkler',
        plantPopulation: 60000,
        expectedYield: 11.0,
      },
      soilData: {
        dateCollected: '2022-11-01',
        soilType: 'Clay',
        pH: 5.0,
        p: 22,
        k: 15,
        ca: 8,
        mg: 3.1,
        na: 1.9,
        cations: 1.6,
        anions: 0.8,
        zn: 0.2,
        mn: 0.3,
        cu: 0.1,
        exhangableAcidity: 0.2,
      },
      createdAt: '2022-11-05T14:20:00Z',
      coordinates: [],
    },
  ]);

  const [farmerSearchTerm, setFarmerSearchTerm] = useState('');
  const [isLoadingFarmers, setIsLoadingFarmers] = useState(false);
  const [farmers, setFarmers] = useState<IFarmer[]>([]);
  const [selectedFarmer, setSelectedFarmer] = useState<IFarmer>();

  // React Hook Form config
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
      fieldPolygon: undefined, // for storing the selected polygon
    },
  });

  // If there's a known farmer, load data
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

  // Final form submission
  const onSubmit = (submission: Submission) => {
    // Convert hectares to float; pass fieldPolygon
    props.onSubmit({
      ...submission,
      fieldPolygon: submission.fieldPolygon,
      hectares: parseFloat(submission.hectares as any),
    });
  };

  // Debounced load farmers
  const loadFarmers = useCallback(() => {
    setIsLoadingFarmers(true);
    apiSearchFarmers(farmerSearchTerm)
      .then(setFarmers)
      .catch((error) => {
        alert('Error loading farmers. Please try again later');
        console.error(error);
      })
      .finally(() => setIsLoadingFarmers(false));
  }, [farmerSearchTerm]);

  useEffect(() => {
    if (farmerSearchTerm.length) {
      setIsLoadingFarmers(true);
      const timeout = setTimeout(loadFarmers, 1000);
      return () => clearTimeout(timeout);
    }
  }, [farmerSearchTerm, loadFarmers]);
  useEffect(() => {}, [selectedFarmer]);
  // Farmer selection
  const handleFarmerSelect = (farmer: IFarmer) => {
    setSelectedFarmer(farmer);
    setValue('farmerId', farmer.id.toString());
    setValue('farmerEmail', farmer.email);
  };
  const handleFarmerDeselect = () => {
    setSelectedFarmer(undefined);
  };

  // For the crop Autocomplete
  const findProduce = (id: any) => {
    return props.allProduce?.find((produce) => produce.id === id);
  };

  return (
    <div className="program-form-container">
      <form className="form" onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} className="form-section">
          {/* Farmer */}
          <Grid item xs={12} className="form-row">
            <label>Farmer</label>
            <Controller
              name="farmerId"
              control={control}
              render={({field: {onChange}, fieldState: {error}}) => (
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

          {/* Field => We'll store it as "fieldPolygon" in the form submission */}
          <Grid item xs={12} className="form-row">
            <label>Field</label>
            <Controller
              name="fieldPolygon"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <Autocomplete
                  id="fieldPolygon"
                  options={selectedFarmer?.farm?.farmPolygons || []}
                  getOptionLabel={(polygon) =>
                    `${polygon.info.fieldName} - ${polygon.info.hectares}ha`
                  }
                  disabled={props.readonly || isLoading}
                  size="small"
                  onChange={(event, newValue) => {
                    // store the selected polygon in the form
                    onChange(newValue);

                    // if a polygon is chosen, pre-populate Crop & Hectares
                    if (newValue) {
                      const {produce, hectares} = newValue.info;
                      if (produce) {
                        setValue('produceId', String(produce.id), {
                          shouldDirty: true,
                          shouldTouch: true,
                          shouldValidate: true,
                        });
                      }
                      if (hectares) {
                        setValue('hectares', hectares, {
                          shouldDirty: true,
                          shouldTouch: true,
                          shouldValidate: true,
                        });
                      }
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      className="input"
                      label="Select Field"
                      variant="outlined"
                      error={!!error}
                      helperText={error ? error.message : null}
                      disabled={props.readonly || isLoading}
                      size="medium"
                    />
                  )}
                />
              )}
              rules={{
                required: 'Field required',
              }}
            />
          </Grid>

          {/* Crop */}
          <Grid item xs={12} className="form-row">
            <label>Crop</label>
            {props.isLoadingProduce && (
              <Skeleton variant="rect" height={54} className="input" />
            )}
            {!props.isLoadingProduce && (
              <Controller
                name="produceId"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <Autocomplete
                    id="produce"
                    options={props.allProduce || []}
                    disabled={
                      props.readonly ||
                      props.isLoadingProduce ||
                      props.isLoading
                    }
                    getOptionLabel={(p: IProduce) => p.name}
                    size="small"
                    value={findProduce(value) || null}
                    onChange={(event, produce) => {
                      onChange(produce?.id);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        className="input"
                        label="Search crop"
                        variant="outlined"
                        error={!!error}
                        helperText={error ? error.message : null}
                        disabled={
                          props.readonly ||
                          props.isLoadingProduce ||
                          props.isLoading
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

          {/* Hectares */}
          <Grid item xs={12} className="form-row">
            <label>Hectares</label>
            <Controller
              name="hectares"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <TextField
                  className="input"
                  label="Select hectares"
                  variant="outlined"
                  type="number"
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  helperText={error ? error.message : null}
                  disabled={props.readonly || props.isLoading}
                />
              )}
              rules={{
                required: 'Hectares required',
              }}
            />
          </Grid>

          {/* Type */}
          <Grid item xs={12} className="form-row">
            <label>Type</label>
            <Controller
              name="type"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <Autocomplete
                  id="type"
                  options={props.programTypes || []}
                  disabled={
                    props.readonly ||
                    props.isLoadingProgramTypes ||
                    props.isLoading
                  }
                  size="small"
                  value={value || null}
                  onChange={(event, newType) => {
                    onChange(newType);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      className="input"
                      label="Select Type"
                      variant="outlined"
                      error={!!error}
                      helperText={error ? error.message : null}
                      disabled={
                        props.readonly ||
                        props.isLoadingProgramTypes ||
                        props.isLoading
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
          </Grid>
        </Grid>

        {/* Sticky Buttons */}
        <div className="sticky-buttons">
          <div className="left-button">
            <Button
              variant="contained"
              onClick={props.onCancel}
              className="cancel-button"
            >
              {props.cancelButtonTitle || 'Clear All'}
            </Button>
          </div>

          <div className="right-button">
            <Button
              variant="contained"
              onClick={props.handleAIClick}
              className="ai-auto-create-btn"
              startIcon={<i className="fas fa-sparkles" />}
            >
              <FontAwesomeIcon icon={faSparkles} className="ai-icon" />
              AI Auto Create
            </Button>

            <Button
              variant="contained"
              color="primary"
              type="submit"
              disabled={
                props.isLoading ||
                props.isLoadingProduce ||
                props.isLoadingProgramTypes
              }
              className="create-btn"
            >
              {props.isLoading ? (
                <CircularProgress color="primary" size={24} thickness={6} />
              ) : (
                props.submitButtonTitle
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
