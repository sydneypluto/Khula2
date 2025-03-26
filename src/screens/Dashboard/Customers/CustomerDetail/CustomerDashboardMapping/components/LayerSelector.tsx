import React from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Grid,
  Button,
} from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';

interface LayerOption {
  key: string;
  icon: React.ReactNode;
  label: string;
}
const LayerSelector = (props: {
  selectedLayer: LayerOption;
  onSelect: any;
  onClose: any;
  layerOptions: LayerOption[];
}) => {
  const {selectedLayer, onSelect, onClose, layerOptions} = props;
  return (
    <Paper
      elevation={3}
      style={{
        padding: 16,
        borderRadius: 16,
        minWidth: 250,
        backgroundColor: '#fff',
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle1" style={{fontWeight: 600}}>
          Layers
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Typography
        variant="caption"
        color="textSecondary"
        gutterBottom
        style={{marginTop: 4}}
      >
        Previewing data from 22 Feb 2025
      </Typography>

      <Grid container spacing={1} style={{marginTop: 8}}>
        {layerOptions &&
          layerOptions.map((layer) => {
            const isSelected = selectedLayer.key === layer.key;
            return (
              <Grid item xs={4} key={layer.key}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => onSelect(layer.key)}
                  style={{
                    backgroundColor: isSelected ? '#E1F4EB' : '#EAF9F1',
                    border: isSelected ? '2px solid #2D9B73' : 'none',
                    color: '#2D9B73',
                    borderRadius: 12,
                    padding: 8,
                    flexDirection: 'column',
                    textTransform: 'none',
                  }}
                >
                  {layer.icon}
                  <Typography
                    variant="caption"
                    style={{
                      marginTop: 4,
                      fontWeight: isSelected ? 700 : 400,
                      color: isSelected ? '#2D9B73' : '#4F4F4F',
                    }}
                  >
                    {layer.label}
                  </Typography>
                </Button>
              </Grid>
            );
          })}
      </Grid>
    </Paper>
  );
};

export default LayerSelector;
