import React from 'react';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {apiGETTEAM} from 'constants/Api';
import {connect} from 'react-redux';
import {ISupplierUserProfile} from 'constants/interfaces';
import {AppBar, Tab, Tabs} from '@material-ui/core';
import {AddOrUpdateCompany} from 'screens/Dashboard/Company/AddOrUpdateCompany';
import {Team} from 'screens/Dashboard/Team/Team';
import {Depots} from 'screens/Dashboard/Depots/Depots';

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
    tabIndex: number;
  } = {
    isLoading: true,
    team: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
    tabIndex: 0,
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
    const {tabIndex} = this.state;
    return (
      <div className="company-container">
        <AppBar
          position="relative"
          elevation={0}
          variant="outlined"
          className="company-tabs"
        >
          <Tabs
            value={tabIndex}
            onChange={(event: React.ChangeEvent<{}>, newValue: number) => {
              this.setState({tabIndex: newValue});
            }}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab label="Details" />
            <Tab label="Depots" />
            <Tab label="Team" />
          </Tabs>
        </AppBar>
        <TabPanel value={tabIndex} index={0}>
          <div className="table-screen">
            <AddOrUpdateCompany user={user} company={user.company} />
          </div>
        </TabPanel>
        <TabPanel value={tabIndex} index={1}>
          <Depots user={user} hideTitle />
        </TabPanel>
        <TabPanel value={tabIndex} index={2}>
          <Team user={user} hideTitle />
        </TabPanel>
      </div>
    );
  }
}

function TabPanel(props: {
  children?: React.ReactNode;
  index: number;
  value: number;
}) {
  const {children, value, index} = props;
  return (
    <div hidden={value !== index}>
      {value === index && <div>{children}</div>}
    </div>
  );
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(Company);
