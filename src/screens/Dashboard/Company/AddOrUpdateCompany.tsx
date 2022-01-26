import React, {useState} from 'react';
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Paper,
  Snackbar,
  TextField,
} from '@material-ui/core';
import {Controller, useForm} from 'react-hook-form';
import {ICompanyProfile, ISupplierUserProfile} from 'constants/interfaces';
import {apiUploadFile} from 'constants/Api';
import IconButton from '@material-ui/core/IconButton';
import Autocomplete from '@material-ui/lab/Autocomplete';

export function AddOrUpdateCompany(props: {
  user: ISupplierUserProfile;
  company?: ICompanyProfile;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [showUpdateSuccessSnackbar, setShowUpdateSuccessSnackbar] = useState(
    false,
  );

  const isAdding = !props.company;
  const isUpdating = !isAdding;

  const handleSubmit = (company: ICompanyProfile) => {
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
      <CompanyForm
        user={props.user}
        company={props.company}
        isLoading={isLoading}
        submitButtonTitle={'Update'}
        onSubmit={handleSubmit}
      />
      <Snackbar
        anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
        open={showUpdateSuccessSnackbar}
        onClose={() => setShowUpdateSuccessSnackbar(false)}
        autoHideDuration={3000}
        message="Company updated successfully"
      />
    </Paper>
  );
}

// todo move CompanyForm to own file
export function CompanyForm(props: {
  user: ISupplierUserProfile;
  company?: ICompanyProfile;
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (company: ICompanyProfile) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
}) {
  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control} = useForm<ICompanyProfile>({
    defaultValues: props?.company,
  });

  const [isUploadingProfileImage, setIsUploadingProfileImage] = useState(false);

  const uploadImage = (event: any) => {
    const image = event?.target?.files?.[0];
    if (!image) return;

    const fileExtension = image.name.split('.').pop()?.substr(0, 4);
    const fileKey = `${new Date().getTime()}_${
      props.user.userId
    }_profile.${fileExtension}`;

    setIsUploadingProfileImage(true);
    return apiUploadFile(image, fileKey)
      .catch((error) => {
        alert('Error uploading image. Please try again later');
        console.error(error);
        throw error;
      })
      .finally(() => setIsUploadingProfileImage(false));
  };

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(props.onSubmit)}>
          <Controller
            name="image"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <Box className="company-picture-container">
                <IconButton
                  component="label"
                  className="company-picture-upload-button"
                  size="medium"
                  disabled={isUploadingProfileImage}
                >
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(event) => {
                      uploadImage(event)?.then(onChange);
                    }}
                  />
                  <div className="avatar-container">
                    {isUploadingProfileImage ? (
                      <CircularProgress
                        color={'primary'}
                        size={20}
                        thickness={6}
                        className={'avatar'}
                      />
                    ) : (
                      <Avatar src={value} className={'avatar'} />
                    )}
                  </div>
                </IconButton>
              </Box>
            )}
          />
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
                disabled={props.isLoading}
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
                disabled={props.isLoading}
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
                disabled={props.isLoading}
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
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'City required',
            }}
          />
          <Controller
            name="province"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <Autocomplete
                id="provinces"
                disableClearable
                options={[
                  'Eastern Cape',
                  'Free State',
                  'Gauteng',
                  'KwaZulu-Natal',
                  'Limpopo',
                  'Mpumalanga',
                  'Northern Cape',
                  'North West',
                  'Western Cape',
                ]}
                getOptionLabel={(province: string) => province}
                size="small"
                value={value}
                onChange={(event, depot) => onChange(depot)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    className="input"
                    label="Province"
                    variant="outlined"
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.isLoading}
                    size="medium"
                  />
                )}
              />
            )}
            rules={{
              required: 'Province required',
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
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'Area code required',
            }}
          />
          <div className="btns-row row">
            {props.cancelButtonTitle && (
              <Button
                className={'secondary-btn'}
                variant="outlined"
                disabled={props.isLoading}
                onSubmit={props.onCancel}
              >
                {props.cancelButtonTitle}
              </Button>
            )}
            <Button
              className={'primary-btn'}
              type="submit"
              variant="outlined"
              color="primary"
              disabled={props.isLoading}
            >
              {props.isLoading ? (
                <CircularProgress color={'primary'} size={24} thickness={6} />
              ) : (
                props.submitButtonTitle
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
