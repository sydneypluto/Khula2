import React from 'react';
import {Box, Typography, Paper, Grid, IconButton} from '@material-ui/core';
import ArrowBackIcon from '@material-ui/icons/ArrowBack';
import EditIcon from '@material-ui/icons/Edit';

interface RiskTag {
  label: string;
  level: 'Low' | 'Mid' | 'High';
}

interface FieldOverviewProps {
  name: string;
  crop: string;
  areaHa: number;
  variety: string;
  planted: string;
  population: string;
  irrigation: string;
  yield: string;
  buyer: string;
  funder: string;
  risks: RiskTag[];
  onBack?: () => void;
}

const getRiskColor = (level: 'Low' | 'Mid' | 'High') => {
  switch (level) {
    case 'Low':
      return '#E5F7F1';
    case 'Mid':
      return '#FFF2E1';
    case 'High':
      return '#FDEAEA';
  }
};

const getRiskTextColor = (level: 'Low' | 'Mid' | 'High') => {
  switch (level) {
    case 'Low':
      return '#1B7A5E';
    case 'Mid':
      return '#D9822B';
    case 'High':
      return '#D14343';
  }
};

export const FieldOverview = ({
  name,
  crop,
  areaHa,
  variety,
  planted,
  population,
  irrigation,
  yield: expectedYield,
  buyer,
  funder,
  risks,
  onBack,
}: FieldOverviewProps) => {
  return (
    <Box p={3} maxWidth={600} margin="auto">
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex" alignItems="center" >
          <IconButton onClick={onBack}>
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h6" style={{fontWeight: 700}}>
              {name}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {crop} ({areaHa} ha)
            </Typography>
          </Box>
        </Box>
        <IconButton>
          <EditIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Buttons */}
      <Box display="flex" justifyContent="space-between" mt={2} mb={3} >
        {['Create program', 'View data log', 'Generate report'].map((label) => (
          <Paper
            key={label}
            style={{
              padding: '12px 16px',
              flex: 1,
              borderRadius: 16,
              backgroundColor: '#D4ECEB',
              textAlign: 'center',
            }}
          >
            <Typography variant="body2" style={{fontWeight: 600}}>
              {label}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Info Section */}
      <Grid container spacing={1}>
        {[
          {label: 'Variety', value: variety},
          {label: 'Planted', value: planted},
          {label: 'Plant population', value: population},
          {label: 'Irrigation', value: irrigation},
          {label: 'Expected yield', value: expectedYield},
          {label: 'Buyer', value: buyer},
          {label: 'Funder', value: funder},
        ].map((item) => (
          <Grid item xs={6} key={item.label}>
            <Typography variant="body2" color="textSecondary">
              {item.label}
            </Typography>
            <Typography variant="body1" style={{fontWeight: 500}}>
              {item.value}
            </Typography>
          </Grid>
        ))}
      </Grid>

      {/* Risk Tags */}
      <Box mt={3} display="flex" flexWrap="wrap" >
        {risks.map((risk, idx) => (
          <Box
            key={idx}
            px={2}
            py={1}
            borderRadius={12}
            bgcolor={getRiskColor(risk.level)}
            style={{
              display: 'inline-block',
              minWidth: 100,
              textAlign: 'center',
            }}
          >
            <Typography
              variant="body2"
              style={{
                fontWeight: 600,
                color: getRiskTextColor(risk.level),
              }}
            >
              {risk.label}
            </Typography>
            <Typography
              variant="caption"
              style={{
                fontWeight: 500,
                color: getRiskTextColor(risk.level),
              }}
            >
              {risk.level} Risk
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
