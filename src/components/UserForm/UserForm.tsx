import {
  IDepot,
  ISupplierUserInput,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {Controller, useForm} from 'react-hook-form';
import React, {useState} from 'react';
import {apiUploadFile} from 'constants/Api';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  InputAdornment,
  TextField,
  Typography,
} from '@material-ui/core';
import IconButton from '@material-ui/core/IconButton';
import {Visibility, VisibilityOff} from '@material-ui/icons';
import {Autocomplete, Skeleton} from '@material-ui/lab';
import {formattedDepotAddress} from 'screens/Dashboard/Depots/DepotTableSetup';
import PhoneIcon from '@material-ui/icons/Phone';
import EmailIcon from '@material-ui/icons/Email';

export function UserForm(props: {
  loggedInUser: ISupplierUserProfile;
  user?: ISupplierUserInput;
  isLoadingDepots?: boolean;
  defaultDepot?: IDepot;
  depots: IDepot[];
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (user: ISupplierUserInput) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  shouldCapturePassword?: boolean;
  hideDepotFields?: boolean;
  smallWidth?: boolean;
  readonly?: boolean;
}) {
  type Submission = ISupplierUserInput & {
    confirmPassword: string;
  };

  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control, getValues} = useForm<Submission>({
    defaultValues: {
      ...(props.defaultDepot && {
        depotId: props.defaultDepot.id,
        latlong:
          props.defaultDepot.latitude + ',' + props.defaultDepot.longitude,
        address: formattedDepotAddress(props.defaultDepot),
      }),
      brandSupplierId: props.loggedInUser.brand?.id,
      companyId: props.loggedInUser.company?.id,
      isActive: true,
      ...props?.user,
    },
  });

  const [isUploadingProfileImage, setIsUploadingProfileImage] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showDepotSelect, setShowDepotSelect] = useState(!props.user?.isAdmin);

  const uploadImage = (event: any) => {
    const image = event?.target?.files?.[0];
    if (!image) return;

    const fileExtension = image.name.split('.').pop()?.substr(0, 4);
    const fileKey = `${new Date().getTime()}_${
      props.loggedInUser.userId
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

  const handleTogglePasswordVisibility = () => {
    setShowPassword((prevState) => !prevState);
  };

  const onSubmit = (submission: Submission) => {
    // admin default depot
    if (submission.isAdmin) {
      submission.depotId = props.defaultDepot?.id || props.depots?.[0]?.id;
    }
    // @ts-ignore
    delete submission.confirmPassword;
    const depot = props.depots.find((depot) => submission.depotId == depot.id);
    const user: ISupplierUserInput = {
      id: submission.id,
      name: submission.name,
      surname: submission.surname,
      email: submission.email,
      password: submission.password,
      phone: submission.phone,
      pictureUrl: submission.pictureUrl,
      isAdmin: submission.isAdmin,
      brandSupplierId: submission.brandSupplierId,
      companyId: submission.companyId,
      isActive: submission.isActive,
      depotId: submission.depotId,
      latlong: submission.latlong,
      address: submission.address,
      ...(depot && {
        depotId: submission.depotId,
        latlong: depot.latitude + ',' + depot.longitude,
        address: formattedDepotAddress(depot),
      }),
    };
    props.onSubmit(user);
  };

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Box className="photo-upload-container form-section">
            <Controller
              name="pictureUrl"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <IconButton
                  component="label"
                  className="avatar"
                  size="medium"
                  disabled={props.readonly || isUploadingProfileImage}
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
                      <Avatar src={value} className="avatar avatar-border" />
                    )}
                  </div>
                </IconButton>
              )}
            />
            {!props.readonly && (
              <Controller
                name="pictureUrl"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <Button
                    component="label"
                    disabled={isUploadingProfileImage}
                    size="small"
                    fullWidth
                  >
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(event) => {
                        uploadImage(event)?.then(onChange);
                      }}
                    />
                    Upload Image
                  </Button>
                )}
              />
            )}
          </Box>
          <Grid container spacing={2} className="form-section">
            <Grid item sm={12}>
              <Typography variant={'subtitle2'} gutterBottom>
                Contact Information
              </Typography>
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              <Controller
                name="name"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    autoFocus
                    className="input"
                    label="First Name"
                    variant="outlined"
                    fullWidth
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || props.isLoading}
                  />
                )}
                rules={{
                  required: 'First name required',
                }}
              />
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              <Controller
                name="surname"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Surname"
                    variant="outlined"
                    fullWidth
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || props.isLoading}
                  />
                )}
                rules={{
                  required: 'Surname required',
                }}
              />
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              <Controller
                name="phone"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Phone"
                    variant="outlined"
                    fullWidth
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || props.isLoading}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
                rules={{
                  required: 'Phone required',
                }}
              />
            </Grid>
            <Grid item xs={props.smallWidth ? 12 : 6}>
              <Controller
                name="email"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Email"
                    variant="outlined"
                    fullWidth
                    value={value}
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || props.isLoading}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
                rules={{
                  required: 'Email required',
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: 'Valid email address required',
                  },
                }}
              />
            </Grid>
          </Grid>
          {props.shouldCapturePassword && (
            <Grid container spacing={2} className="form-section">
              <Grid item xs={12}>
                <Typography variant={'subtitle2'}>Password</Typography>
              </Grid>
              <Grid item xs={props.smallWidth ? 12 : 6}>
                <Controller
                  name="password"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <TextField
                      className="input"
                      label="Password"
                      variant="outlined"
                      fullWidth
                      type={showPassword ? 'text' : 'password'}
                      value={value}
                      onChange={onChange}
                      error={!!error}
                      helperText={error ? error.message : null}
                      disabled={props.readonly || props.isLoading}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="toggle password visibility"
                              onClick={handleTogglePasswordVisibility}
                              onMouseDown={handleTogglePasswordVisibility}
                            >
                              {showPassword ? (
                                <Visibility />
                              ) : (
                                <VisibilityOff />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                  rules={{
                    required: 'Password required',
                    minLength: {
                      value: 8,
                      message: 'Password should contain at least 8 characters',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={props.smallWidth ? 12 : 6}>
                <Controller
                  name="confirmPassword"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <TextField
                      className="input"
                      label="Confirm password"
                      variant="outlined"
                      fullWidth
                      type={showPassword ? 'text' : 'password'}
                      value={value}
                      onChange={onChange}
                      error={!!error}
                      helperText={error ? error.message : null}
                      disabled={props.readonly || props.isLoading}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="toggle password visibility"
                              onClick={handleTogglePasswordVisibility}
                              onMouseDown={handleTogglePasswordVisibility}
                            >
                              {showPassword ? (
                                <Visibility />
                              ) : (
                                <VisibilityOff />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                  rules={{
                    required: 'Password required',
                    validate: (value) =>
                      value === getValues('password') ||
                      'Passwords do not match',
                  }}
                />
              </Grid>
            </Grid>
          )}
          {!props.hideDepotFields && (
            <Grid container spacing={2} className="form-section">
              <Grid item xs={12}>
                <Typography variant={'subtitle2'}>Depot Information</Typography>
              </Grid>
              <Grid item xs={12} style={{marginTop: '-0.5rem'}}>
                <Controller
                  name="isAdmin"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          color="primary"
                          defaultChecked={props.user?.isAdmin}
                          checked={value}
                          onChange={(event) => {
                            const isAdmin = event.target.checked;
                            onChange(isAdmin);
                            setShowDepotSelect(!isAdmin);
                          }}
                          disabled={props.readonly || props.isLoading}
                        />
                      }
                      label={
                        <Typography variant={'body2'} color={'textSecondary'}>
                          Admin User - Manage all depots
                        </Typography>
                      }
                    />
                  )}
                />
              </Grid>
              {showDepotSelect && (
                <Grid item xs={12}>
                  {props.isLoadingDepots && (
                    <Skeleton variant="rect" height={54} className="input" />
                  )}
                  {!props.isLoadingDepots && (
                    <Controller
                      name="depotId"
                      control={control}
                      render={({
                        field: {onChange, value},
                        fieldState: {error},
                      }) => (
                        <Autocomplete
                          id="depots"
                          disableClearable
                          options={props.depots}
                          getOptionLabel={(depot: IDepot) => depot.name}
                          size="small"
                          fullWidth
                          disabled={props.readonly || props.isLoading}
                          value={props.depots.find(
                            (depot) => depot.id === value,
                          )}
                          onChange={(event, depot) => onChange(depot.id)}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              className="input"
                              label="Depot"
                              variant="outlined"
                              fullWidth
                              error={!!error}
                              helperText={error ? error.message : null}
                              disabled={props.readonly || props.isLoading}
                              size="medium"
                            />
                          )}
                        />
                      )}
                      rules={{
                        required: 'Depot required',
                      }}
                    />
                  )}
                </Grid>
              )}
            </Grid>
          )}
          {!props.readonly && (
            <Grid container spacing={2} style={{marginTop: '1rem'}}>
              <Grid item xs={12} sm={6}>
                {props.cancelButtonTitle && (
                  <Button
                    className={'secondary-btn'}
                    variant="contained"
                    fullWidth
                    disableElevation
                    disabled={
                      props.isLoading ||
                      props.isLoadingDepots ||
                      isUploadingProfileImage
                    }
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
                  fullWidth
                  disableElevation
                  color="primary"
                  disabled={
                    props.isLoading ||
                    props.isLoadingDepots ||
                    isUploadingProfileImage
                  }
                >
                  {props.isLoading ? (
                    <CircularProgress
                      color={'primary'}
                      size={24}
                      thickness={6}
                    />
                  ) : (
                    props.submitButtonTitle
                  )}
                </Button>
              </Grid>
            </Grid>
          )}
        </form>
      </div>
    </div>
  );
}
