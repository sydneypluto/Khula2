import {Skeleton} from '@material-ui/lab';
import React, {useState} from 'react';
import {
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  Typography,
} from '@material-ui/core';
import {IFarmInputPurchaseOrder} from 'constants/interfaces';
import Dialog from '@material-ui/core/Dialog';
import DialogTitle from '@material-ui/core/DialogTitle';
import DialogContent from '@material-ui/core/DialogContent';
import DialogActions from '@material-ui/core/DialogActions';
import {apiGpayWalletTransfer} from 'constants/Api';

export function PurchaseOrderGpayTransfer(props: {
  isLoading: boolean;
  purchaseOrder?: IFarmInputPurchaseOrder;
  onTransferred: VoidFunction;
}) {
  const [isTransferring, setIsTransferring] = useState(false);
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);

  const handleTransfer = () => {
    if (!props.purchaseOrder || props.purchaseOrder.gpayReceiptNo) return;
    if (!props.purchaseOrder.expectedPaymentDate) {
      alert(
        'Error transferring to AECI wallet. PO has no expected payment date',
      );
      return;
    }
    const purchaseOrderId = props.purchaseOrder.id;
    setIsTransferring(true);
    return (
      Promise.resolve()
        .then(() => setIsTransferDialogOpen(false))
        .then(() => apiGpayWalletTransfer(purchaseOrderId))
        .then(() => props.onTransferred())
        // refreshed in parent component onTransferred
        .catch((error) => {
          alert('Error transferring to AECI wallet. Please try again later');
          console.error(error);
        })
        .finally(() => setIsTransferring(false))
    );
  };

  if (props.isLoading || !props.purchaseOrder)
    return <Skeleton variant="rect" height={200} style={{borderRadius: 8}} />;

  return (
    <>
      <Card className="supporting-documents-card" variant="outlined">
        {!!props.purchaseOrder.gpayReceiptNo && (
          <>
            <Box className="row">
              <Box className="date-container">
                <Typography className="bold" variant="body2">
                  Transferred
                </Typography>
              </Box>
              <Box className="title-container">
                <Typography className="bold" variant="body2">
                  Receipt No
                </Typography>
              </Box>
            </Box>
            <div>
              <Divider />
              <div className={'row'}>
                <Box className="date-container">
                  <Typography variant="body2" color="textSecondary">
                    Yes
                  </Typography>
                </Box>
                <Box className="title-container">
                  <Typography variant="body2" color="textSecondary">
                    {props.purchaseOrder.gpayReceiptNo}
                  </Typography>
                </Box>
              </div>
            </div>
          </>
        )}
        {/* // todo PO transfer permissions*/}
        {!props.purchaseOrder.gpayReceiptNo &&
          props.purchaseOrder.expectedPaymentDate && (
            <>
              <Divider />
              <Box padding={1} display={'flex'} justifyContent={'center'}>
                <Button
                  variant={'text'}
                  size={'small'}
                  color={'primary'}
                  onClick={() => {
                    setIsTransferDialogOpen(true);
                  }}
                  disabled={isTransferring}
                >
                  {isTransferring ? (
                    <CircularProgress
                      color={'primary'}
                      size={24}
                      thickness={6}
                    />
                  ) : (
                    'Transfer To AECI Wallet'
                  )}
                </Button>
              </Box>
            </>
          )}
      </Card>
      <TransferConfirmationDialog
        isOpen={isTransferDialogOpen}
        onClose={() => setIsTransferDialogOpen(false)}
        onConfirm={handleTransfer}
      />
    </>
  );
}

function TransferConfirmationDialog(props: {
  isOpen: boolean;
  onClose: () => any;
  onConfirm: () => any;
}) {
  return (
    <Dialog
      className="quote-line-item-remove-confirmation-dialog positive-dialog"
      disableEscapeKeyDown
      open={props.isOpen}
      onClose={props.onClose}
    >
      <DialogTitle className="heading">Transfer to AECI Wallet</DialogTitle>
      <DialogContent className="body">
        Are you sure you want to transfer to AECI GPAY wallet?
      </DialogContent>
      <DialogActions>
        <Button className="cancel-button" onClick={props.onClose}>
          Cancel
        </Button>
        <Button className="accept-button" onClick={props.onConfirm}>
          Transfer
        </Button>
      </DialogActions>
    </Dialog>
  );
}
