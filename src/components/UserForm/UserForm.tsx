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
  InputAdornment,
  TextField,
} from '@material-ui/core';
import IconButton from '@material-ui/core/IconButton';
import {Visibility, VisibilityOff} from '@material-ui/icons';
import {Autocomplete} from '@material-ui/lab';

// todo replace old user forms (team member) with this one

export function UserForm(props: {
  loggedInUser: ISupplierUserProfile;
  defaultDepot?: IDepot;
  depots: IDepot[];
  user?: ISupplierUserInput;
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (user: ISupplierUserInput) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  shouldCapturePassword?: boolean;
  hideDepotFields?: boolean;
}) {
  type Submission = ISupplierUserInput & {
    confirmPassword: string;
  };

  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control, getValues} = useForm<Submission>({
    defaultValues: props?.user,
  });

  const [isUploadingProfileImage, setIsUploadingProfileImage] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showDepotSelect, setShowDepotSelect] = useState(
    !props.user?.canViewOrdersAcrossAllDepots,
  );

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

  const onSubmit = (user: Submission) => {
    // admin default depot
    if (user.canViewOrdersAcrossAllDepots) {
      user.depotId = props.defaultDepot?.id || props.depots?.[0]?.id;
    }
    // @ts-ignore
    delete user.confirmPassword;
    props.onSubmit(user);
  };

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="pictureUrl"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <Box className="user-picture-container">
                <IconButton
                  component="label"
                  className="user-picture-upload-button"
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
                label="First Name"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'First name required',
            }}
          />
          <Controller
            name="surname"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Surname"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'Surname required',
            }}
          />
          <Controller
            name="phone"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Phone"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'Phone required',
            }}
          />
          <Controller
            name="email"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Email"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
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
          {props.shouldCapturePassword && (
            <Controller
              name="password"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <TextField
                  className="input"
                  label="Password"
                  variant="outlined"
                  type={showPassword ? 'text' : 'password'}
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  helperText={error ? error.message : null}
                  disabled={props.isLoading}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={handleTogglePasswordVisibility}
                          onMouseDown={handleTogglePasswordVisibility}
                        >
                          {showPassword ? <Visibility /> : <VisibilityOff />}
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
          )}
          {props.shouldCapturePassword && (
            <Controller
              name="confirmPassword"
              control={control}
              render={({field: {onChange, value}, fieldState: {error}}) => (
                <TextField
                  className="input"
                  label="Confirm password"
                  variant="outlined"
                  type={showPassword ? 'text' : 'password'}
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  helperText={error ? error.message : null}
                  disabled={props.isLoading}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={handleTogglePasswordVisibility}
                          onMouseDown={handleTogglePasswordVisibility}
                        >
                          {showPassword ? <Visibility /> : <VisibilityOff />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              )}
              rules={{
                required: 'Password required',
                validate: (value) =>
                  value === getValues('password') || 'Passwords do not match',
              }}
            />
          )}
          {!props.hideDepotFields && (
            <>
              <Controller
                name="canViewOrdersAcrossAllDepots"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        color="primary"
                        checked={value}
                        onChange={(event) => {
                          const isAdmin = event.target.checked;
                          onChange(isAdmin);
                          setShowDepotSelect(!isAdmin);
                        }}
                      />
                    }
                    label="Admin User (can view data across all depots)"
                  />
                )}
              />
              {showDepotSelect && (
                <Controller
                  name="depotId"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      id="depots"
                      disableClearable
                      options={props.depots}
                      getOptionLabel={(depot: IDepot) => depot.name}
                      size="small"
                      value={props.depots.find((depot) => depot.id === value)}
                      onChange={(event, depot) => onChange(depot.id)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          className="input"
                          label="Depot"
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
                    required: 'Depot required',
                  }}
                />
              )}
            </>
          )}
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
