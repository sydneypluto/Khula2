import {
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Paper,
} from '@material-ui/core';
import React from 'react';
import {ICompletedSupportForm} from 'constants/interfaces';
import {Skeleton} from '@material-ui/lab';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import moment from 'moment';

export function CustomerFormsCard(props: {
  forms: ICompletedSupportForm[];
  isLoading?: boolean;
}) {
  if (props.isLoading)
    return <Skeleton variant="rect" height={200} style={{borderRadius: 8}} />;

  if (!props.forms?.length) return null;

  const {forms} = props;

  const formDate = (form: ICompletedSupportForm) => {
    const date = form.reverse()?.[0]?.date;
    if (!date) return;
    return moment(date).format('DD MMM YYYY HH:mm');
  };

  return (
    <Paper variant="outlined">
      <List>
        {forms.map((form, index) => (
          <>
            <ListItem key={index} button>
              <ListItemText secondary={formDate(form)} />
              <ListItemSecondaryAction>
                <IconButton>
                  <ChevronRightIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          </>
        ))}
      </List>
    </Paper>
  );
}
