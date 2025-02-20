import React from 'react';
import { Box, Typography } from '@material-ui/core';
import './FinancialInformationTab.scss';

const FinancialInformationTab: React.FC = () => {
  return (
    <Box className="financial-information-tab">
      <Typography variant="h6">Financial Information</Typography>
      <Typography variant="body1">
        Dummy content for the Financial Information tab.
      </Typography>
    </Box>
  );
};

export default FinancialInformationTab;
