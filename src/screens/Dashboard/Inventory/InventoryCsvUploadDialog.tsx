import Dialog from '@material-ui/core/Dialog';
import DialogTitle from '@material-ui/core/DialogTitle';
import DialogContent from '@material-ui/core/DialogContent';
import React from 'react';

export function InventoryCsvUploadDialog(props: {
  open: boolean;
  onClose: VoidFunction;
}) {
  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      className="update-password-dialog"
    >
      <DialogTitle>Upload Inventory</DialogTitle>
      <DialogContent></DialogContent>
    </Dialog>
  );
}
