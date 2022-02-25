import React from 'react';
import {apiDELETETEAMMEMBER} from 'constants/Api';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {ISupplierUserProfile} from 'constants/interfaces';
import {connect} from 'react-redux';
import {Avatar, Button, CircularProgress} from '@material-ui/core';

type RemoveMemberProp = {
  user: ISupplierUserProfile;
  teamMember: ISupplierUserProfile;
};

/**
 * Component for removing team members
 */
class RemoveTeamMember extends React.Component<RemoveMemberProp> {
  state = {
    shouldShowSuccess: false,
    isLoading: false,
  };

  cancel() {
    raTOGGLESIDEPANEL(false, undefined);
  }

  submit() {
    const {user, teamMember} = this.props;
    this.setState({isLoading: true}, () => {
      this.setState({shouldShowSuccess: true, isLoading: false});

      apiDELETETEAMMEMBER(user, teamMember.id)
        .then((data: any) => {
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

  render() {
    const {teamMember} = this.props;
    const {shouldShowSuccess, isLoading} = this.state;

    return (
      <div className="add-member-container roboto">
        {!shouldShowSuccess && (
          <div>
            <div className="sub-header">
              Are you sure you want to remove the following team member?
            </div>
            <div className="row member-info-holder" style={{marginTop: '2rem'}}>
              <div className="img-holder">
                <Avatar src={teamMember.pictureUrl} className={'avatar'} />
              </div>
              <div className="member-info">
                <div className="member-name">
                  {teamMember.name} {teamMember.surname}
                </div>
              </div>
            </div>
            <div className="form">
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
                  onClick={() => this.submit()}
                >
                  {isLoading ? (
                    <CircularProgress color="inherit" size={24} thickness={6} />
                  ) : (
                    'Remove'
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
                Member has been successfully deleted from your team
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

export default connect(mapStateToProps)(RemoveTeamMember);
