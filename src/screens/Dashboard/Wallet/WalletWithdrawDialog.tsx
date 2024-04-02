import Dialog from '@material-ui/core/Dialog';
import DialogTitle from '@material-ui/core/DialogTitle';
import DialogContent from '@material-ui/core/DialogContent';
import {
  Button,
  CircularProgress,
  Grid,
  TextField,
  Typography,
} from '@material-ui/core';
import React, {useEffect, useState} from 'react';
import {Controller, useForm} from 'react-hook-form';
import {IGenericType, ISupplierUserProfile} from 'constants/interfaces';
import {apiGetBankAccountTypes, apiGetBankTypes} from 'constants/Api';
import {Skeleton} from '@material-ui/lab';

export function WalletWithdrawDialog(props: {
  user: ISupplierUserProfile;
  maxWithdrawalAmount: number;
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
    // todo withdraw api
    new Promise((resolve) => setTimeout(resolve, 2000))
      .then(props.onConfirm)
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

  return (
    <Dialog
      open={props.open}
      onClose={props.onCancel}
      className="update-password-dialog"
    >
      <DialogTitle>Withdraw From Wallet</DialogTitle>
      <DialogContent>
        {isLoadingBankInfo && <Skeleton variant="rect" height={80} />}
        {!isLoadingBankInfo && (
          <Typography variant="body2">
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
          maxWithdrawalAmount={props.maxWithdrawalAmount}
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
  amount: number;
};

export function WalletWithdrawForm(props: {
  maxWithdrawalAmount: number;
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (submission: WalletWithdrawFormSubmission) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
}) {
  type Submission = WalletWithdrawFormSubmission;

  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control} = useForm<Submission>();

  const onSubmit = (submission: Submission) => {
    props.onSubmit({
      amount: submission.amount,
    });
  };

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2} className="form-section">
            <Grid item xs={12}>
              <Controller
                name="amount"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Amount (R)"
                    variant="outlined"
                    type="number"
                    fullWidth
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.isLoading}
                  />
                )}
                rules={{
                  required: 'Amount required',
                  validate: (value) => {
                    if (value <= 0 || isNaN(value))
                      return 'Invalid withdrawal amount';
                    if (value > props.maxWithdrawalAmount)
                      return 'Withdrawal amount should be less that available balance';
                    return true;
                  },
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
