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

export interface ISoilData {
  soilType?: string;
  pH?: number;
  P?: number;
  K?: number;
  Ca?: number;
  Mg?: number;
  Na?: number;
  cations?: number;
  exchangeableAcidity?: number;
  anions?: number;
  Zn?: number;
  Mn?: number;
  Cu?: number;
}

const SOIL_TYPES = ['Clay', 'Loamy', 'Sandy', 'Peat', 'Chalky'];

interface Props {
  initialSoilData?: ISoilData;
  onSubmit: (data: ISoilData) => void;
  onCancel?: () => void;
}

export const AddNewFieldSoilData = ({
                                      initialSoilData,
                                      onSubmit,
                                      onCancel,
                                    }: Props) => {
  // Use "defaultValues" to re-hydrate from initialSoilData
  const {control, handleSubmit, reset, watch} = useForm<ISoilData>({
    defaultValues: initialSoilData || {},
  });

  const selectedSoilType = watch('soilType');

  const handleClear = () => {
    reset({});
  };

  return (
    <Box
      p={3}
      borderRadius={12}
      boxShadow={1}
      bgcolor="#FAFAFA"
      maxWidth={600}
      margin="auto"
    >
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" style={{fontWeight: 600}}>
          Input soil data
        </Typography>
      </Box>

      <form
        onSubmit={handleSubmit((data) => {
          onSubmit(data);
        })}
      >
        {/* SOIL TYPE */}
        <Box mb={3}>
          <Typography style={{fontSize: 14, fontWeight: 500, marginBottom: 8}}>
            Soil Type
          </Typography>
          <Box display="flex" flexWrap="wrap">
            {SOIL_TYPES.map((type) => (
              <Controller
                key={type}
                name="soilType"
                control={control}
                render={({field: {onChange, value}}) => (
                  <Chip
                    label={type}
                    clickable
                    onClick={() => onChange(type)}
                    style={{
                      marginRight: 8,
                      marginBottom: 8,
                      backgroundColor: value === type ? '#2D9B73' : undefined,
                      color: value === type ? '#fff' : undefined,
                    }}
                  />
                )}
              />
            ))}
          </Box>
        </Box>

        {/* NUTRIENTS */}
        <Typography style={{fontSize: 14, fontWeight: 500, marginBottom: 8}}>
          Nutrients
        </Typography>
        <Grid container spacing={2}>
          {[
            {name: 'P', label: 'Phosphorus (P)'},
            {name: 'K', label: 'Potassium (K)'},
            {name: 'Ca', label: 'Calcium (Ca)'},
            {name: 'Mg', label: 'Magnesium (Mg)'},
            {name: 'Na', label: 'Sodium (Na)'},
            {name: 'cations', label: 'Cations'},
            {name: 'anions', label: 'Anions'},
            {name: 'Zn', label: 'Zinc'},
            {name: 'Mn', label: 'Manganese'},
            {name: 'Cu', label: 'Copper'},
            {name: 'exchangeableAcidity', label: 'Exchangeable Acidity'},
            {name: 'pH', label: 'pH'},
          ].map(({name, label}) => (
            <Grid item xs={12} sm={6} key={name}>
              <Controller
                name={name as keyof ISoilData}
                control={control}
                render={({field}) => (
                  <TextField
                    {...field}
                    type="number"
                    label={label}
                    fullWidth
                    variant="outlined"
                    placeholder="Enter value"
                    size="small"
                    InputProps={{
                      style: {backgroundColor: '#fff', borderRadius: 8},
                    }}
                  />
                )}
              />
            </Grid>
          ))}
        </Grid>

        {/* Action buttons */}
        <Box mt={4} display="flex" justifyContent="space-between" alignItems="center">
          <Button onClick={handleClear} style={{color: '#2D9B73', fontWeight: 600}}>
            Clear All
          </Button>
          <Box display="flex" gridColumnGap={8}>
            {onCancel && (
              <Button
                onClick={onCancel}
                variant="outlined"
                style={{
                  borderRadius: 24,
                  padding: '6px 18px',
                  borderColor: '#ccc',
                  backgroundColor: '#f9f9f9',
                }}
              >
                Back
              </Button>
            )}
            <Button
              variant="contained"
              color="primary"
              type="submit"
              style={{
                backgroundColor: '#2D9B73',
                borderRadius: 24,
                padding: '6px 24px',
              }}
            >
              Add
            </Button>
          </Box>
        </Box>
      </form>
    </Box>
  );
};
