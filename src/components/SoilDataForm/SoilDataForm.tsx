// SoilDataForm.tsx

import React from 'react';
import { useForm, Controller } from 'react-hook-form';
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
  pH?: number;
  p?: number;  // Phosphorus
  k?: number;  // Potassium
  n?: number;  // Nitrogen
  ca?: number;
  mg?: number;
  na?: number;
  cations?: number;
  anions?: number;
  zn?: number;
  mn?: number;
  cu?: number;
  exhangableAcidity?: number;
}

interface SoilDataFormProps {
  initialSoilData?: ISoilData;
  onSubmit: (data: ISoilData) => void;
  onCancel?: () => void; // if you want a separate Cancel/Close
}

export function SoilDataForm(props: SoilDataFormProps) {
  const { onSubmit, onCancel, initialSoilData } = props;

  const {
    handleSubmit,
    control,
    reset,
    watch,
  } = useForm<ISoilData>({
    defaultValues: {
      soilType: initialSoilData?.soilType || '',
      pH: initialSoilData?.pH,
      p: initialSoilData?.p,
      k: initialSoilData?.k,
      n: initialSoilData?.n,
      ca: initialSoilData?.ca,
      mg: initialSoilData?.mg,
      na: initialSoilData?.na,
      cations: initialSoilData?.cations,
      anions: initialSoilData?.anions,
      zn: initialSoilData?.zn,
      mn: initialSoilData?.mn,
      cu: initialSoilData?.cu,
      exhangableAcidity: initialSoilData?.exhangableAcidity,
    },
  });

  const selectedSoilType = watch('soilType');

  // Handler for resetting all fields
  const handleClearAll = () => {
    reset({
      soilType: '',
      pH: undefined,
      n: undefined,
      p: undefined,
      k: undefined,
      ca: undefined,
      mg: undefined,
      na: undefined,
      cations: undefined,
      anions: undefined,
      zn: undefined,
      mn: undefined,
      cu: undefined,
      exhangableAcidity: undefined,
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
                  render={({ field: { onChange } }) => (
                    <Chip
                      label={type}
                      clickable
                      onClick={() => onChange(type)}
                      className={
                        selectedSoilType === type ? 'soil-chip active' : 'soil-chip'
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
              {/* Nitrogen (N) */}
              <Grid item xs={12}>
                <Controller
                  name="n"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Nitrogen levels (N)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>

              {/* Phosphorus (P) */}
              <Grid item xs={12}>
                <Controller
                  name="p"
                  control={control}
                  render={({ field }) => (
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
                  name="k"
                  control={control}
                  render={({ field }) => (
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

            <Typography variant="subtitle2" className="optional-heading">
              Optional fields
            </Typography>
            <Grid container spacing={2}>
              {/* Zinc (zn) */}
              <Grid item xs={12}>
                <Controller
                  name="zn"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Zinc levels (Z)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
              {/* Magnesium (mg) */}
              <Grid item xs={12}>
                <Controller
                  name="mg"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Magnesium (M)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
            </Grid>

            <Typography variant="subtitle2" className="optional-heading">
              Additional
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Controller
                  name="pH"
                  control={control}
                  render={({ field }) => (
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
              <Grid item xs={12}>
                <Controller
                  name="ca"
                  control={control}
                  render={({ field }) => (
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
                  name="na"
                  control={control}
                  render={({ field }) => (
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
                  render={({ field }) => (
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
                  name="anions"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Anions"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="mn"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Manganese (Mn)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="cu"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      type="number"
                      label="Copper (Cu)"
                      variant="outlined"
                      fullWidth
                      placeholder="Enter quantity"
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="exhangableAcidity"
                  control={control}
                  render={({ field }) => (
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
