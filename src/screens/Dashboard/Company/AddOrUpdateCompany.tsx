import React, {useState} from 'react';
import {
  Button,
  CircularProgress,
  Paper,
  Snackbar,
  TextField,
} from '@material-ui/core';
import {Controller, useForm} from 'react-hook-form';
import {ICompanyProfile} from 'constants/interfaces';

export function AddOrUpdateCompany(props: {company?: ICompanyProfile}) {
  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control} = useForm<ICompanyProfile>({
    defaultValues: props?.company,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showUpdateSuccessSnackbar, setShowUpdateSuccessSnackbar] = useState(
    false,
  );

  const isAdding = !props.company;
  const isUpdating = !isAdding;

  const onSubmit = (company: ICompanyProfile) => {
    setIsLoading(true);
    new Promise((resolve) => setTimeout(resolve, 2000))
      .then(() => isAdding && console.log('adding company'))
      .then(() => isUpdating && console.log('updating company'))
      .then(() => console.log({company}))
      .then(() => setShowUpdateSuccessSnackbar(true))
      .catch((err) => {
        alert('Failed to update company at the moment. Please try again later');
        console.error('Failed to update company', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <Paper variant="outlined" className="form-outer-container">
      <div className="generic-form-container">
        <div className="form-container">
          <form className="form" onSubmit={handleSubmit(onSubmit)}>
            <Controller
              name="name"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <TextField
                  className="input"
                  label="Name"
                  variant="outlined"
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  helperText={error ? error.message : null}
                  disabled={isLoading}
                />
              )}
              rules={{
                required: 'Name required',
              }}
            />
            <Controller
              name="addressLine1"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <TextField
                  className="input"
                  label="Address Line 1"
                  variant="outlined"
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  helperText={error ? error.message : null}
                  disabled={isLoading}
                />
              )}
              rules={{
                required: 'Address line 1 required',
              }}
            />
            <Controller
              name="addressLine2"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <TextField
                  className="input"
                  label="Address Line 2"
                  variant="outlined"
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  helperText={error ? error.message : null}
                  disabled={isLoading}
                />
              )}
              rules={{
                required: 'Address line 2 required',
              }}
            />
            <Controller
              name="city"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <TextField
                  className="input"
                  label="City"
                  variant="outlined"
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  helperText={error ? error.message : null}
                  disabled={isLoading}
                />
              )}
              rules={{
                required: 'City required',
              }}
            />
            <Controller
              name="areaCode"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <TextField
                  className="input"
                  label="Area Code"
                  variant="outlined"
                  type="number"
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  helperText={error ? error.message : null}
                  disabled={isLoading}
                />
              )}
              rules={{
                required: 'Area code required',
              }}
            />
            <div className="btns-row row">
              <Button
                className={'primary-btn'}
                type="submit"
                variant="outlined"
                color="primary"
                disabled={isLoading}
              >
                {isLoading ? (
                  <CircularProgress color={'primary'} size={24} thickness={6} />
                ) : (
                  'Update Company'
                )}
              </Button>
            </div>
          </form>
        </div>
        <Snackbar
          anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
          open={showUpdateSuccessSnackbar}
          onClose={() => setShowUpdateSuccessSnackbar(false)}
          autoHideDuration={3000}
          message="Company updated successfully"
        />
      </div>
    </Paper>
  );
}
