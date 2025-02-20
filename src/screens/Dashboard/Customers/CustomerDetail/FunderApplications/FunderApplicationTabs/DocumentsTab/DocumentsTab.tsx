import React from 'react';
import { Box, Typography } from '@material-ui/core';
import './DocumentsTab.scss';

const DocumentsTab: React.FC = () => {
  return (
    <Box className="documents-tab">
      <Typography variant="h6">Documents</Typography>
      <Typography variant="body1">
        Dummy content for the Documents tab.
      </Typography>
    </Box>
  );
};

export default DocumentsTab;
