import React from 'react';
import { Box, Typography } from '@material-ui/core';
import './PreviousApplicationsTab.scss';

const PreviousApplicationsTab: React.FC = () => {
  return (
    <Box className="previous-applications-tab">
      <Typography variant="h6">Previous Applications</Typography>
      <Typography variant="body1">
        Dummy content for the Previous Applications tab.
      </Typography>
    </Box>
  );
};

export default PreviousApplicationsTab;
