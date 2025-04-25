import React, {useState} from 'react';
import {IFdProductionPlan, ISupplierUserProfile} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {
  List,
  ListItem,
  ListItemText,
  Box,
  ListItemSecondaryAction,
  Button,
  Typography,
} from '@material-ui/core';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import {ESidePanelView} from 'constants/index';

const EditFdProductionPlans = (props: {
  user: ISupplierUserProfile;
  plans?: IFdProductionPlan[];
}) => {
  const [plans] = useState(props.plans || []);

  const handleEdit = (plan: IFdProductionPlan) => {
    const type = {
      panelType: ESidePanelView.EDIT_FD_PRODUCTION_PLAN,
      data: plan,
    };
    reduxToggleSidePanel(true, type, false);
  };

  const handleAdd = () => {
    const type = {
      panelType: ESidePanelView.EDIT_FD_PRODUCTION_PLAN,
      data: undefined,
    };
    reduxToggleSidePanel(true, type, false);
  };

  // return mui list of plans. use plan.crop.name as title. each line should have a chevron icon

  // const handleCancel = () => {
  //   reduxToggleSidePanel(false, null);
  // };
  //
  // const canWrite = true;

  return (
    <Box margin={'1rem'}>
      <Box marginLeft={1}>
        <Typography variant="subtitle2" gutterBottom>
          Production Plans
        </Typography>
      </Box>
      <List>
        {plans.map((plan) => (
          <ListItem key={plan.id} button onClick={() => handleEdit(plan)}>
            <Box display="flex" justifyContent="space-between" width="100%">
              <ListItemText primary={plan.crop?.name} />
              <ListItemSecondaryAction>
                <ChevronRightIcon />
              </ListItemSecondaryAction>
            </Box>
          </ListItem>
        ))}
      </List>
      <Button variant="text" fullWidth onClick={handleAdd} color={'primary'}>
        Add
      </Button>
    </Box>
  );
};

export default EditFdProductionPlans;
