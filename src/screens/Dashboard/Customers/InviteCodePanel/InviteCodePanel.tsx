import React from 'react';
import ShareInviteCode from './components/ShareInviteCode';
import {Box, Button, Typography} from '@material-ui/core';
import {NavigationService} from 'services/index';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';

const InviteCodePanel = (props: {notInCustomers?: boolean}) => {
  return (
    <div className="panel-container">
      <Box mb={3}>
        <Typography variant="h6">
          Manage your customers with Khula! CRM
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Digital, more professional, and closer to your customers than ever
          before
        </Typography>
      </Box>
      <Box mb={0}>
        <ShareInviteCode />
      </Box>
      {props.notInCustomers && (
        <Box
          display="flex"
          flexDirection="row"
          justifyContent="flex-end"
          style={{marginBottom: '-1rem'}}
        >
          <Button
            color="primary"
            onClick={() => NavigationService.navigate(`/customers/`)}
            endIcon={<ChevronRightIcon />}
          >
            View Customers
          </Button>
        </Box>
      )}
    </div>
  );
};

export default InviteCodePanel;
