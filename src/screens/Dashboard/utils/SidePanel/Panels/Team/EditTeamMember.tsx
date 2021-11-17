import React from 'react';
import TextField from '@material-ui/core/TextField';
import {
  apiGETACTIVEDEPOTS,
  apiUPDATETEAMMEMBER,
  apiUploadFile,
} from 'constants/Api';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {
  IDepot,
  IGenericResponse,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {connect} from 'react-redux';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {_ToTitleCase} from 'constants/index';
import IconButton from '@material-ui/core/IconButton';

type EditTeamMemberProp = {
  user: ISupplierUserProfile;
  teamMember: ISupplierUserProfile;
};

/**
 * Component to edit a team member's details
 */
class EditTeamMember extends React.Component<EditTeamMemberProp> {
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
    shouldShowSuccess: false,
    isLoading: false,
    isActive: true,
    canViewOrdersAcrossAllDepots: false,
    depot: undefined,
  };

  componentDidMount() {
    const {user, teamMember} = this.props;
    this.setState({...this.props.teamMember}, () => {
      if (user.canViewOrdersAcrossAllDepots) {
        this.setState({isLoadingDepots: true}, () => {
          apiGETACTIVEDEPOTS()
            .then((allDepots) => {
              this.setState({
                isLoadingDepots: false,
                allDepots,
                depot: teamMember.depot,
                canViewOrdersAcrossAllDepots:
                  teamMember.canViewOrdersAcrossAllDepots,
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
      nextError: null,
      [input.name]: input.value,
      [`${input.name}Error`]: null,
    });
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

  submit() {
    const {user, teamMember} = this.props;
    const {name, surname, email, phone, pictureUrl} = this.state;
    this.setState({isLoading: true}, () => {
      const update = {
        id: teamMember.id,
        ...(name.length > 0 && {name}),
        ...(surname.length > 0 && {surname}),
        ...(email.length > 0 && {email}),
        ...(phone.length > 0 && {phone}),
        ...(pictureUrl.length > 0 && {pictureUrl}),
        address: this.state.depot
          ? this.depotAddress(this.state.depot || user.depot!)
          : undefined,
        latlong: this.state.depot
          ? this.depotLatLong(this.state.depot || user.depot!)
          : undefined,
        depotId: this.state.canViewOrdersAcrossAllDepots
          ? 1
          : // @ts-ignore
            parseInt(this.state.depot?.id),
        canViewOrdersAcrossAllDepots: this.state.canViewOrdersAcrossAllDepots,
      };

      apiUPDATETEAMMEMBER(user, update)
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
    const {email, phone} = this.state;

    const emailRegex = new RegExp(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
    );
    const phoneRegex = new RegExp(/^\d+$/);

    const emailError = emailRegex.test(email)
      ? null
      : 'Please enter a valid email';
    const phoneError = phoneRegex.test(phone)
      ? null
      : 'Please enter a valid number';

    this.setState({emailError, phoneError});
    if (!emailError && !phoneError) this.submit();
  }

  fieldsCompleted() {
    const {name, surname, email, phone} = this.state;
    return (
      name.length > 0 &&
      surname.length > 0 &&
      email.length > 0 &&
      phone.length > 0
    );
  }

  render() {
    const {
      isLoadingDepots,
      allDepots,
      name,
      surname,
      email,
      emailError,
      phone,
      phoneError,
      pictureUrl,
      isUploadingProfileImage,
      canViewOrdersAcrossAllDepots,
      depot,
      shouldShowSuccess,
      isLoading,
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
                <div>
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
                </div>
                {isAdmin && (
                  <>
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
                    'Update'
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
                {"You have successfully updated your team member's details"}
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

export default connect(mapStateToProps)(EditTeamMember);
