import React from 'react';
import { Box, Typography } from '@material-ui/core';
import './CustomerProfileKycTab.scss';

const CustomerProfileKycTab: React.FC = () => {
  return (
    <Box className="customer-profile-kyc-tab">
      <Typography variant="h6">Customer Profile (KYC)</Typography>
      <Typography variant="body1">
        Dummy content for the Customer Profile (KYC) tab.
      </Typography>
    </Box>
  );
};

export default CustomerProfileKycTab;
