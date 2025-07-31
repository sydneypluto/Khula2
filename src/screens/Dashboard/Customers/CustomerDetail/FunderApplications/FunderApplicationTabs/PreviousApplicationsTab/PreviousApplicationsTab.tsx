import React from 'react';
import {Box, Typography, Paper} from '@material-ui/core';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faClipboardList} from '@fortawesome/pro-regular-svg-icons'; // Or any relevant icon
import './PreviousApplicationsTab.scss';

const PreviousApplicationsTab: React.FC = () => {
  return (
    <Box className="previous-applications-tab">
      <Paper className="previous-applications-card" variant="outlined">
        <Box className="header-row">
          <FontAwesomeIcon icon={faClipboardList} className="big-icon" />
          <Typography variant="h6" className="title">
            Previous Applications
          </Typography>
        </Box>

        <Typography variant="body1" className="subtitle">
          You have no previous applications at this time.
        </Typography>
        <Typography variant="body2" className="description">
          Once you submit and finalize your applications, they will appear here
          for quick reference. You can review, download, or continue to build
          upon them as needed.
        </Typography>
      </Paper>
    </Box>
  );
};

export default PreviousApplicationsTab;
