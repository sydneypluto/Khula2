import React from 'react';
import { Box, Typography } from '@material-ui/core';
import './FarmProfileTab.scss';

const FarmProfileTab: React.FC = () => {
  return (
    <Box className="farm-profile-tab">
      <Typography variant="h6">Farm Profile</Typography>
      <Typography variant="body1">
        Dummy content for the Farm Profile tab.
      </Typography>
    </Box>
  );
};

export default FarmProfileTab;
