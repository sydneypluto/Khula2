import Dialog from '@material-ui/core/Dialog';
import DialogTitle from '@material-ui/core/DialogTitle';
import DialogContent from '@material-ui/core/DialogContent';
import {Button, Typography} from '@material-ui/core';
import DialogActions from '@material-ui/core/DialogActions';
import React from 'react';

export function WalletWithdrawDialog(props: {
  open: boolean;
  onConfirm: () => any;
  onCancel: () => any;
}) {
  return (
    <Dialog
      open={props.open}
      onClose={props.onCancel}
      className="update-password-dialog"
    >
      <DialogTitle>Withdraw From Wallet</DialogTitle>
      <DialogContent>
        <Typography variant="body2">
          Bank: ABSA <br />
          Account: 1234 5678 9087 <br />
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={props.onCancel} autoFocus>
          Cancel
        </Button>
        <Button onClick={props.onConfirm} color="primary">
          Withdraw
        </Button>
      </DialogActions>
    </Dialog>
  );
}
