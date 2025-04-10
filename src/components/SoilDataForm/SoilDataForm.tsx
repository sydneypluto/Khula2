// SoilDataForm.tsx

import React from 'react';
import {useForm, Controller} from 'react-hook-form';
import {
  Box,
  Button,
  Chip,
  Grid,
  TextField,
  Typography,
} from '@material-ui/core';
import './SoilDataForm.scss';

// Soil types you want to display as selectable chips
const SOIL_TYPES = ['Clay', 'Loamy', 'Sandy', 'Peat', 'Chalky'];

/**
 * The shape of your soilData object:
 */
export interface ISoilData {
  soilType?: string;
  ph?: number;
  P?: number; // Phosphorus
  K?: number; // Potassium
  Ca?: number;
  Mg?: number;
  Na?: number;
  cations?: number;
  exchangeableAcidity?: number;
}

interface SoilDataFormProps {
  initialSoilData?: ISoilData;
  onSubmit: (data: ISoilData) => void;
  onCancel?: () => void; // if you want a separate Cancel/Close
}

export function SoilDataForm(props: SoilDataFormProps) {
  const {onSubmit, initialSoilData} = props;
  const {handleSubmit, control, reset, watch} = useForm<ISoilData>({
    defaultValues: {
      soilType: initialSoilData?.soilType || '',
      ph: initialSoilData?.ph || (initialSoilData as any).pH,
      P: initialSoilData?.P,
      K: initialSoilData?.K,
      Ca: initialSoilData?.Ca,
      Mg: initialSoilData?.Mg,
      Na: initialSoilData?.Na,
      cations: initialSoilData?.cations,
      exchangeableAcidity: initialSoilData?.exchangeableAcidity,
    },
  });

  const selectedSoilType = watch('soilType');

  // Handler for resetting all fields
  const handleClearAll = () => {
    reset({
      soilType: '',
      ph: undefined,
      P: undefined,
      K: undefined,
      Ca: undefined,
      Mg: undefined,
      Na: undefined,
      cations: undefined,
      exchangeableAcidity: undefined,
    });
  };

  return (
    <div className="soil-data-form-container">
      <Typography variant="h6" className="title">
        Input soil data
      </Typography>

      {/*
        We separate the scrolling region (the fields) from the fixed bottom actions.
        This allows the fields to scroll, but the buttons remain visible.
      */}
      <form onSubmit={handleSubmit(onSubmit)} className="soil-data-form">
        <div className="scrollable-section">
          <Box className="soil-type-row">
            <Typography variant="subtitle2" className="sub-heading">
              Soil type
            </Typography>

            <Box className="chip-wrapper">
              {SOIL_TYPES.map((type) => (
                <Controller
                  key={type}
                  name="soilType"
                  control={control}
                  render={({field: {onChange}}) => (
                    <Chip
                      label={type}
                      clickable
                      onClick={() => onChange(type)}
                      className={
                        selectedSoilType === type
                          ? 'soil-chip active'
                          : 'soil-chip'
                      }
                    />
                  )}
                />
              ))}
            </Box>
          </Box>

          <Box className="main-fields">
            <Typography variant="subtitle2" className="section-heading">
              Primary nutrients
            </Typography>
            <Grid container spacing={2}>
              {/* Phosphorus (P) */}
              <Grid item xs={12}>
                <Controller
                  name="P"
                  control={control}
                  render={({field}) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Phosphorus levels (P)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>

              {/* Potassium (K) */}
              <Grid item xs={12}>
                <Controller
                  name="K"
                  control={control}
                  render={({field}) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Potassium levels (K)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              {/* Magnesium (mg) */}
              <Grid item xs={12}>
                <Controller
                  name="Mg"
                  control={control}
                  render={({field}) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Magnesium (Mg)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="Ca"
                  control={control}
                  render={({field}) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Calcium (Ca)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="Na"
                  control={control}
                  render={({field}) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Sodium (Na)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="cations"
                  control={control}
                  render={({field}) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Cations"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="exchangeableAcidity"
                  control={control}
                  render={({field}) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Exchangeable acidity"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="ph"
                  control={control}
                  render={({field}) => (
                    <TextField
                      {...field}
                      type="number"
                      label="pH"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter pH"
                    />
                  )}
                />
              </Grid>
            </Grid>
          </Box>
        </div>

        <div className="bottom-actions">
          <Button onClick={handleClearAll} className="clear-all-btn">
            Clear All
          </Button>
          <Button
            variant="contained"
            color="primary"
            type="submit"
            className="submit-btn"
          >
            Add
          </Button>
        </div>
      </form>
    </div>
  );
}
