import React from 'react';
import TextField from '@material-ui/core/TextField';
import {apiGETACTIVEDEPOTS, apiUPDATETEAMMEMBER} from 'constants/Api';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import Loader from 'components/Loader/Loader';
import {
  IDepot,
  IGenericResponse,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {connect} from 'react-redux';
import {Button, Checkbox, FormControlLabel} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {_ToTitleCase} from 'constants/index';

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

  cancel() {
    raTOGGLESIDEPANEL(false, null);
  }

  submit() {
    const {user, teamMember} = this.props;
    const {name, surname, email, phone} = this.state;
    this.setState({isLoading: true}, () => {
      const update = {
        id: teamMember.id,
        ...(name.length > 0 && {name}),
        ...(surname.length > 0 && {surname}),
        ...(email.length > 0 && {email}),
        ...(phone.length > 0 && {phone}),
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
    const {teamMember} = this.props;
    const {
      isLoadingDepots,
      allDepots,
      name,
      surname,
      email,
      emailError,
      phone,
      phoneError,
      canViewOrdersAcrossAllDepots,
      depot,
      shouldShowSuccess,
      isLoading,
    } = this.state;
    const isAdmin = this.props.user.canViewOrdersAcrossAllDepots;

    if (isLoadingDepots)
      return (
        <div className="add-member-container p-8">
          <Loader />
        </div>
      );

    return (
      <div className="add-member-container roboto">
        {!shouldShowSuccess && (
          <div>
            <div className="header">Edit Team Member</div>
            <div className="sub-header">
              {teamMember.name} {teamMember.surname}
            </div>
            <div className="form">
              <form noValidate autoComplete="off">
                <div>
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
                  variant="contained"
                  onClick={() => this.cancel()}
                >
                  Cancel
                </Button>
                <Button
                  className={'primary-btn'}
                  variant="contained"
                  onClick={() => this.validate()}
                >
                  {isLoading ? <Loader secondary /> : 'Update'}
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
