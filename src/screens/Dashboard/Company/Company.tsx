import React from 'react';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {apiGETTEAM} from 'constants/Api';
import {connect} from 'react-redux';
import {ISupplierUserProfile} from 'constants/interfaces';
import {Typography} from '@material-ui/core';
import {AddOrUpdateCompany} from 'screens/Dashboard/Company/AddOrUpdateCompany';

type CompanyProps = {
  user: ISupplierUserProfile;
};

/**
 * Component used to display team members
 */
class Company extends React.Component<CompanyProps> {
  state: {
    isLoading: boolean;
    team: ISupplierUserProfile[];
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
  } = {
    isLoading: true,
    team: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
  };

  addMember() {
    const type = {
      panelType: ESidePanelView.ADD_TEAM_MEMBER,
      data: {},
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGETTEAM()
        .then((team: ISupplierUserProfile[]) => {
          this.setState({team, isLoading: false});
        })
        .catch((err) => {
          alert('Error loading team members');
          console.error(err);
          this.setState({team: [], isLoading: false});
        });
    });
  }

  refreshTeamMembers() {
    this.setState({isRefreshing: true}, () => {
      apiGETTEAM()
        .then((team: ISupplierUserProfile[]) => {
          this.setState({
            team,
            isRefreshing: false,
            showRefreshedSnackbar: true,
          });
        })
        .catch((err) => {
          alert('Error loading team members');
          console.error(err);
          this.setState({team: [], isRefreshing: false});
        });
    });
  }

  editTeamMember(teamMember: ISupplierUserProfile) {
    const type = {
      panelType: ESidePanelView.EDIT_TEAM_MEMBER,
      data: teamMember,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  removeTeamMember(teamMember: ISupplierUserProfile) {
    const type = {
      panelType: ESidePanelView.REMOVE_TEAM_MEMBER,
      data: teamMember,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  render() {
    const user = this.props.user;
    return (
      <div className="table-screen company-container">
        <Typography variant="h5" className="page-title">
          My Company
        </Typography>
        <AddOrUpdateCompany user={user} company={user.company} />
      </div>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(Company);
