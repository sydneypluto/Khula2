import React from 'react';
import { Box, Typography } from '@material-ui/core';
import './SnapShotTab.scss';

const SnapShotTab: React.FC = () => {
  return (
    <Box className="snapshot-tab">
      <Typography variant="h6">Snapshot</Typography>
      <Typography variant="body1">
        This is a dummy Snapshot tab displaying funding summary info.
      </Typography>
    </Box>
  );
};

export default SnapShotTab;
