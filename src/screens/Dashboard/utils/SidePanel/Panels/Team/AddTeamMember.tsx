import React from 'react';
import TextField from '@material-ui/core/TextField';
import {
  apiADDTEAMMEMBER,
  apiGETACTIVEDEPOTS,
  apiUploadFile,
} from 'constants/Api';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {
  IDepot,
  IGenericResponse,
  ISupplierUserInput,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {connect} from 'react-redux';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {
  Button,
  FormControlLabel,
  Checkbox,
  Box,
  CircularProgress,
  Avatar,
} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {_ToTitleCase} from 'constants/index';
import IconButton from '@material-ui/core/IconButton';

type AddTeamMemberProps = {
  user: ISupplierUserProfile;
};

/**
 * Component for adding new team members
 */
class AddTeamMember extends React.Component<AddTeamMemberProps> {
  state = {
    isLoadingDepots: false,
    allDepots: [],
    name: '',
    surname: '',
    email: '',
    emailError: '',
    phone: '',
    phoneError: '',
    pictureUrl: '',
    isUploadingProfileImage: false,
    password: '',
    passwordError: '',
    confirmPassword: '',
    confirmPasswordError: '',
    canViewOrdersAcrossAllDepots: false,
    depot: undefined,
    shouldShowSuccess: false,
    isLoading: false,
  };

  componentDidMount() {
    const {user} = this.props;
    this.setState({depot: user.depot}, () => {
      if (user.canViewOrdersAcrossAllDepots) {
        this.setState({isLoadingDepots: true}, () => {
          apiGETACTIVEDEPOTS()
            .then((allDepots) => {
              const user = this.props.user;
              this.setState({
                isLoadingDepots: false,
                allDepots,
                depot: user.depot,
              });
            })
            .catch((error) => {
              alert('Error loading order details');
              console.error(error);
              this.setState({isLoadingDepots: false, allDepots: []});
            });
        });
      }
    });
  }

  handleText(e: any) {
    const input = e.target;
    this.setState({
      [input.name]: input.value,
      [`${input.name}Error`]: null,
    });
  }

  handleImageUpload(event: any) {
    const image = event?.target?.files?.[0];
    if (!image) return;

    const fileExtension = image.name.split('.').pop()?.substr(0, 4);
    const fileKey = `${new Date().getTime()}_${
      this.props.user.userId
    }_profile.${fileExtension}`;

    this.setState({isUploadingProfileImage: true});
    apiUploadFile(image, fileKey)
      .then((pictureUrl) => this.setState({pictureUrl}))
      .catch((error) => {
        alert('Error uploading image. Please try again later');
        console.error(error);
      })
      .finally(() => this.setState({isUploadingProfileImage: false}));
  }

  cancel() {
    raTOGGLESIDEPANEL(false, null);
  }

  depotLatLong(depot: IDepot) {
    return depot.latitude + ',' + depot.longitude;
  }

  depotAddress(depot: IDepot) {
    return [
      depot.address1,
      depot.address2,
      depot.address3,
      depot.address4,
      depot.address5,
    ]
      .filter((line) => !!line)
      .map((line) => _ToTitleCase(line))
      .join(', ');
  }

  submit() {
    const {user} = this.props;
    this.setState({isLoading: true}, () => {
      // todo add support for more team member fields: isActive, latlong, pictureUrl, roles
      const teamMember: ISupplierUserInput = {
        name: this.state.name,
        surname: this.state.surname,
        email: this.state.email,
        phone: this.state.phone,
        ...(this.state.pictureUrl.length > 0 && {
          pictureUrl: this.state.pictureUrl,
        }),
        password: this.state.password,
        address: this.state.depot
          ? this.depotAddress(this.state.depot || user.depot!)
          : undefined,
        isActive: true,
        latlong: this.state.depot
          ? this.depotLatLong(this.state.depot || user.depot!)
          : undefined,
        depotId: this.state.canViewOrdersAcrossAllDepots
          ? 1
          : // @ts-ignore
            parseInt(this.state.depot?.id),
        canViewOrdersAcrossAllDepots: this.state.canViewOrdersAcrossAllDepots,
      };
      apiADDTEAMMEMBER(teamMember)
        .then((data: IGenericResponse) => {
          if (data.success) {
            this.setState({shouldShowSuccess: true, isLoading: false});
          } else {
            alert(data.message);
          }
        })
        .catch((e: any) => {
          alert(e.message);
          this.setState({isLoading: false});
        });
    });
  }

  validate() {
    const {email, phone, password, confirmPassword} = this.state;

    const emailRegex = new RegExp(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
    );
    const phoneRegex = new RegExp(/^\d+$/);
    const passwordRegex = new RegExp(
      /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9])(?!.*\s).{8,15}$/,
    );

    const emailError = emailRegex.test(email)
      ? null
      : 'Please enter a valid email';
    const phoneError = phoneRegex.test(phone)
      ? null
      : 'Please enter a valid number';
    const passwordError = passwordRegex.test(password)
      ? null
      : `Password should be 8 to 15 characters long and contain at least one lowercase letter,
            one uppercase letter, 
            one numeric digit, 
            and one special character`;
    const confirmPasswordError =
      password === confirmPassword ? null : 'Passwords do not match';

    this.setState({
      emailError,
      phoneError,
      passwordError,
      confirmPasswordError,
    });
    if (!emailError && !phoneError && !passwordError && !confirmPasswordError)
      this.submit();
  }

  fieldsCompleted() {
    const {name, surname, email, phone, password, confirmPassword} = this.state;
    return (
      name.length > 0 &&
      surname.length > 0 &&
      email.length > 0 &&
      phone.length > 0 &&
      password.length > 0 &&
      confirmPassword.length > 0
    );
  }

  render() {
    const {
      allDepots,
      name,
      surname,
      email,
      emailError,
      phone,
      phoneError,
      pictureUrl,
      isUploadingProfileImage,
      password,
      passwordError,
      confirmPassword,
      confirmPasswordError,
      shouldShowSuccess,
      canViewOrdersAcrossAllDepots,
      depot,
      isLoading,
      isLoadingDepots,
    } = this.state;
    const isAdmin = this.props.user.canViewOrdersAcrossAllDepots;

    if (isLoadingDepots)
      return (
        <div className="add-member-container p-8">
          <Box display="flex" justifyContent="center">
            <CircularProgress color={'primary'} size={20} thickness={6} />
          </Box>
        </div>
      );

    return (
      <div className="add-member-container roboto">
        {!shouldShowSuccess && (
          <div>
            <div className="form">
              <form noValidate autoComplete="off">
                <div className="profile-picture-container">
                  <IconButton
                    component="label"
                    className="profile-picture-upload-button"
                    size="small"
                    disabled={isUploadingProfileImage}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(event) => this.handleImageUpload(event)}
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
                        <Avatar src={pictureUrl} className={'avatar'} />
                      )}
                    </div>
                  </IconButton>
                </div>
                <br />
                <TextField
                  name="name"
                  className="text-input"
                  label="First Name"
                  variant="outlined"
                  value={name}
                  onChange={(e) => this.handleText(e)}
                />
                <br />
                <TextField
                  name="surname"
                  className="text-input"
                  label="Surname"
                  variant="outlined"
                  value={surname}
                  onChange={(e) => this.handleText(e)}
                />
                <br />
                <TextField
                  name="phone"
                  className="text-input"
                  label="Phone Number"
                  variant="outlined"
                  helperText={phoneError}
                  value={phone}
                  onChange={(e) => this.handleText(e)}
                />
                <br />
                <TextField
                  name="email"
                  className="text-input"
                  label="Email"
                  variant="outlined"
                  helperText={emailError}
                  value={email}
                  onChange={(e) => this.handleText(e)}
                />
                <br />
                <TextField
                  name="password"
                  className="text-input"
                  label="Password"
                  variant="outlined"
                  type="password"
                  helperText={passwordError}
                  value={password}
                  onChange={(e) => this.handleText(e)}
                />
                <br />
                <TextField
                  name="confirmPassword"
                  className="text-input"
                  label="Confirm Password"
                  variant="outlined"
                  type="password"
                  helperText={confirmPasswordError}
                  value={confirmPassword}
                  onChange={(e) => this.handleText(e)}
                />
                {isAdmin && (
                  <>
                    <br />
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={canViewOrdersAcrossAllDepots}
                          onChange={(event) =>
                            this.setState({
                              canViewOrdersAcrossAllDepots:
                                event.target.checked,
                            })
                          }
                          color="primary"
                        />
                      }
                      label="Can manage orders across all depots"
                    />
                    {!canViewOrdersAcrossAllDepots && (
                      <>
                        <br />
                        <Autocomplete
                          id="depots"
                          disableClearable
                          options={allDepots}
                          getOptionLabel={(depot: IDepot) => depot.name}
                          size="small"
                          value={depot}
                          onChange={(event, depot) => this.setState({depot})}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              size="small"
                              variant="outlined"
                              label="Depot"
                            />
                          )}
                        />
                      </>
                    )}
                  </>
                )}
              </form>
              <div className="btns row">
                <Button
                  className={'secondary-btn'}
                  variant="outlined"
                  onClick={() => this.cancel()}
                >
                  Cancel
                </Button>
                <Button
                  className={'primary-btn'}
                  variant="outlined"
                  color="primary"
                  onClick={() => this.validate()}
                >
                  {isLoading ? (
                    <CircularProgress
                      color={'primary'}
                      size={20}
                      thickness={6}
                    />
                  ) : (
                    'Add To Team'
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
        {shouldShowSuccess && (
          <div className="success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">
                This member has been successfully added to your team
              </div>
            </div>
            <div className="next-btn pointer" onClick={() => this.cancel()}>
              Close
            </div>
          </div>
        )}
      </div>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(AddTeamMember);
