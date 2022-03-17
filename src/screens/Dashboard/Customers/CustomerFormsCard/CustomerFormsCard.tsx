import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Paper,
  Typography,
} from '@material-ui/core';
import React, {useState} from 'react';
import {ICompletedSupportForm} from 'constants/interfaces';
import {Skeleton} from '@material-ui/lab';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import moment from 'moment';
import TextField from '@material-ui/core/TextField';
import CloseIcon from '@material-ui/icons/Close';

export function CustomerFormsCard(props: {
  customerUserId: string;
  forms: ICompletedSupportForm[];
  isLoading?: boolean;
}) {
  const [openedForm, setOpenedForm] = useState<ICompletedSupportForm>();

  if (props.isLoading)
    return <Skeleton variant="rect" height={200} style={{borderRadius: 8}} />;

  if (!props.forms?.length) return null;

  const {forms} = props;

  const formDate = (form?: ICompletedSupportForm) => {
    if (!form) return '';
    const date = form.reverse()?.[0]?.date;
    if (!date) return '';
    return moment(date).format('DD MMM YYYY HH:mm');
  };

  return (
    <Paper variant="outlined">
      <List>
        {forms
          .filter((form) => form.length)
          .map((form, index) => (
            <>
              <ListItem key={index} button onClick={() => setOpenedForm(form)}>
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
      <SupportFormDialog
        open={!!openedForm}
        title={formDate(openedForm)}
        form={openedForm}
        customerUserId={props.customerUserId}
        onClose={() => setOpenedForm(undefined)}
      />
    </Paper>
  );
}

function SupportFormDialog(props: {
  open: boolean;
  title: string;
  form?: ICompletedSupportForm;
  customerUserId: string;
  onClose: () => any;
}) {
  if (!props.form) return null;
  return (
    <Dialog
      className="support-form-dialog"
      open={props.open}
      onClose={props.onClose}
    >
      <DialogTitle>
        <IconButton
          edge="start"
          color="inherit"
          onClick={props.onClose}
          aria-label="close"
        >
          <CloseIcon />
        </IconButton>
        Completed Form - {props.title}
      </DialogTitle>
      <DialogContent>
        {props.form
          .sort((a, b) => a.id.localeCompare(b.id))
          .map((message) => (
            <Box mb={2} key={message.id}>
              {message.from.id !== props.customerUserId ? (
                <Typography variant="body1">{message.message}</Typography>
              ) : (
                <TextField
                  variant="filled"
                  size="small"
                  fullWidth
                  defaultValue={message.message}
                  disabled
                />
              )}
            </Box>
          ))}
      </DialogContent>
      {/* <DialogActions>*/}
      {/*  <Button onClick={() => null} color={'primary'}>*/}
      {/*    Download*/}
      {/*  </Button>*/}
      {/* </DialogActions>*/}
    </Dialog>
  );
}
