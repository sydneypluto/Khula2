import React from 'react';
import {apiDELETETEAMMEMBER} from 'constants/Api';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import Loader from 'components/Loader/Loader';
import {ISupplierUserProfile} from 'constants/interfaces';
import {connect} from 'react-redux';
import {Button} from '@material-ui/core';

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
            <div className="header">Remove Team Member</div>
            <div className="sub-header">
              Are you sure you want to remove the following profile on your team
              members?
            </div>
            <div className="row member-info-holder" style={{marginTop: '2rem'}}>
              <div className="img-holder">
                <img
                  className="img"
                  src={teamMember.pictureUrl}
                  alt={teamMember.name}
                />{' '}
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
                  variant="contained"
                  onClick={() => this.cancel()}
                >
                  Cancel
                </Button>
                <Button
                  className={'primary-btn'}
                  variant="contained"
                  onClick={() => this.submit()}
                >
                  {isLoading ? <Loader secondary /> : 'Remove'}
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
