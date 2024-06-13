import Dialog from '@material-ui/core/Dialog';
import DialogTitle from '@material-ui/core/DialogTitle';
import DialogContent from '@material-ui/core/DialogContent';
import {
  Button,
  CircularProgress,
  Grid,
  InputAdornment,
  TextField,
  Typography,
} from '@material-ui/core';
import React, {useEffect, useState} from 'react';
import {Controller, useForm} from 'react-hook-form';
import {
  IGenericType,
  ISupplierUserProfile,
  IWalletTransaction,
} from 'constants/interfaces';
import {
  apiGetBankAccountTypes,
  apiGetBankTypes,
  apiSavePurchaseOrderSupportingDocument,
  apiUploadFile,
  apiWalletWithdraw,
} from 'constants/Api';
import {Skeleton} from '@material-ui/lab';
import moment from 'moment';
import {_NumberWithSpaces} from 'constants/index';
import IconButton from '@material-ui/core/IconButton';
import OpenInNewIcon from '@material-ui/icons/OpenInNew';

export function WalletWithdrawDialog(props: {
  user: ISupplierUserProfile;
  transaction?: IWalletTransaction;
  open: boolean;
  onConfirm: () => any;
  onCancel: () => any;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const [isLoadingBankInfo, setIsLoadingBankInfo] = useState(true);
  const [bankTypes, setBankTypes] = useState<IGenericType[]>([]);
  const [bankAccountTypes, setBankAccountTypes] = useState<IGenericType[]>([]);

  useEffect(() => {
    setIsLoadingBankInfo(true);
    apiGetBankTypes()
      .then(setBankTypes)
      .then(apiGetBankAccountTypes)
      .then(setBankAccountTypes)
      .catch((error) => {
        alert('Failed to load bank information. Please try again later');
        console.error(error);
      })
      .finally(() => setIsLoadingBankInfo(false));
  }, [props.user]);

  const handleSubmit = (submission: WalletWithdrawFormSubmission) => {
    setIsLoading(true);
    const purchaseOrder = props.transaction?.inputsPurchaseOrder;
    if (!purchaseOrder) return;
    apiSavePurchaseOrderSupportingDocument({
      purchaseOrderId: purchaseOrder.id,
      title: 'Withdrawal Delivery Note',
      url: submission.deliveryNoteUrl,
    })
      .then(() => apiWalletWithdraw(submission.pin, purchaseOrder.id))
      .then((response) => {
        if (!response.success) {
          alert(response.message);
        }
        if (response.success) props.onConfirm();
      })
      .catch((err) => {
        console.log('Failed to withdraw from wallet', err);
        alert('Unable to withdraw at the moment. Please try again later');
      })
      .finally(() => setIsLoading(false));
  };

  const company = props.user.company;
  const bankName = bankTypes.find((type) => type.id === company?.bankId)?.name;
  const bankAccountType = bankAccountTypes.find(
    (type) => type.id === company?.bankAccountTypeId,
  )?.name;
  const bankAccountNumber = company?.bankAccountNumber;
  const bankBranchCode = company?.bankBranchCode;

  const transaction = props.transaction;

  return (
    <Dialog
      open={props.open}
      onClose={props.onCancel}
      className="update-password-dialog"
    >
      <DialogTitle>Withdraw From Wallet</DialogTitle>
      <DialogContent>
        {transaction && (
          <Typography variant="body2">
            Transaction Date:{' '}
            {moment(transaction.TransactionDate).format('YYYY-MM-DD')}
            <br />
            Reference: {transaction.Reference}
            <br />
            Amount: R {_NumberWithSpaces(transaction.Amount)}
            <br />
          </Typography>
        )}
        {isLoadingBankInfo && <Skeleton variant="rect" height={80} />}
        {!isLoadingBankInfo && (
          <Typography variant="body2">
            <br />
            Bank: {bankName}
            <br />
            Account Type: {bankAccountType}
            <br />
            Account Number: {bankAccountNumber}
            <br />
            Branch Code: {bankBranchCode}
            <br />
          </Typography>
        )}
        <WalletWithdrawForm
          isLoading={isLoading || isLoadingBankInfo}
          submitButtonTitle={'Withdraw'}
          onSubmit={handleSubmit}
          cancelButtonTitle={'Cancel'}
          onCancel={props.onCancel}
        />
      </DialogContent>
    </Dialog>
  );
}

export type WalletWithdrawFormSubmission = {
  pin: string;
  deliveryNoteUrl: string;
};

export function WalletWithdrawForm(props: {
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (submission: WalletWithdrawFormSubmission) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
}) {
  type Submission = WalletWithdrawFormSubmission;

  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control} = useForm<Submission>();

  const [isUploadingDocument, setIsUploadingDocument] = useState(false);

  const onSubmit = (submission: Submission) => {
    props.onSubmit({
      pin: submission.pin,
      deliveryNoteUrl: submission.deliveryNoteUrl,
    });
  };

  const uploadDocument = (event: any) => {
    const document = event?.target?.files?.[0];
    if (!document) return;

    const fileExtension = document.name.split('.').pop()?.substr(0, 4);
    const fileKey = `/${new Date().getTime()}.${fileExtension}`;

    setIsUploadingDocument(true);
    return apiUploadFile(document, fileKey)
      .catch((error) => {
        alert('Error uploading document. Please try again later');
        console.error(error);
        throw error;
      })
      .finally(() => setIsUploadingDocument(false));
  };

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2} className="form-section">
            <Grid item sm={12}>
              <Controller
                name="deliveryNoteUrl"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Delivery Note"
                    variant="outlined"
                    fullWidth
                    value={value}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={true}
                    InputProps={{
                      endAdornment: (
                        <>
                          {value && (
                            <InputAdornment position="end">
                              <IconButton
                                disabled={isUploadingDocument}
                                href={value}
                                target="_blank"
                                title="Open Label Document"
                                size="small"
                              >
                                <OpenInNewIcon />
                              </IconButton>
                            </InputAdornment>
                          )}
                          <InputAdornment position="end">
                            <Button
                              disabled={isUploadingDocument}
                              variant={'text'}
                              size="small"
                              component="label" // important for input upload to work
                            >
                              <input
                                type="file"
                                accept="**"
                                hidden
                                onChange={(event) =>
                                  uploadDocument(event)?.then(onChange)
                                }
                              />
                              {isUploadingDocument ? (
                                <CircularProgress
                                  color={'primary'}
                                  size={20}
                                  thickness={6}
                                  className={'avatar'}
                                />
                              ) : (
                                'Upload'
                              )}
                            </Button>
                          </InputAdornment>
                        </>
                      ),
                    }}
                  />
                )}
                rules={{
                  required: 'Delivery note required',
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="pin"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Pin"
                    variant="outlined"
                    type="password"
                    fullWidth
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.isLoading}
                  />
                )}
                rules={{
                  required: 'Pin required',
                }}
              />
            </Grid>
          </Grid>
          <Grid
            container
            spacing={2}
            style={{paddingTop: '1rem', paddingBottom: '1rem'}}
          >
            <Grid item xs={12} sm={6}>
              {props.cancelButtonTitle && (
                <Button
                  className={'secondary-btn'}
                  variant="contained"
                  disableElevation
                  fullWidth
                  disabled={props.isLoading}
                  onClick={props.onCancel}
                >
                  {props.cancelButtonTitle}
                </Button>
              )}
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button
                className={'primary-btn'}
                type="submit"
                variant="contained"
                disableElevation
                fullWidth
                color="primary"
                disabled={props.isLoading}
              >
                {props.isLoading ? (
                  <CircularProgress color={'primary'} size={24} thickness={6} />
                ) : (
                  props.submitButtonTitle
                )}
              </Button>
            </Grid>
          </Grid>
        </form>
      </div>
    </div>
  );
}
