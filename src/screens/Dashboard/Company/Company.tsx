import React from 'react';
import {connect} from 'react-redux';
import {ICompanyProfile, ISupplierUserProfile} from 'constants/interfaces';
import {AppBar, Snackbar, Tab, Tabs} from '@material-ui/core';
import {AddOrUpdateCompany} from 'screens/Dashboard/Company/AddOrUpdateCompany';
import {Team} from 'screens/Dashboard/Team/Team';
import {Depots} from 'screens/Dashboard/Depots/Depots';
import {apiGetCompany} from 'constants/Api';
import {Skeleton} from '@material-ui/lab';

type CompanyProps = {
  user: ISupplierUserProfile;
};

/**
 * Component used to display team members
 */
class Company extends React.Component<CompanyProps> {
  state: {
    tabIndex: number;
    isLoading: boolean;
    company?: ICompanyProfile;
    showUpdateCompanySuccessSnackbar: boolean;
  } = {
    tabIndex: 0,
    isLoading: false,
    company: undefined,
    showUpdateCompanySuccessSnackbar: false,
  };

  componentDidMount() {
    this.refreshCompany();
  }

  refreshCompany() {
    this.setState({isLoading: true}, () => {
      const user = this.props.user;
      apiGetCompany(user.company?.id.toString() || '')
        .then((company: ICompanyProfile) => {
          this.setState({company, isLoading: false});
        })
        .catch((err) => {
          alert('Error loading company. Please try again later');
          console.error(err);
          this.setState({company: undefined});
        })
        .finally(() => this.setState({isLoading: false}));
    });
  }

  render() {
    const user = this.props.user;
    const {
      tabIndex,
      isLoading,
      company,
      showUpdateCompanySuccessSnackbar,
    } = this.state;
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
            {isLoading && (
              <Skeleton
                variant="rect"
                height={670}
                width={440}
                style={{borderRadius: 8}}
              />
            )}
            {!isLoading && (
              <AddOrUpdateCompany
                user={user}
                company={company}
                onUpdate={() => {
                  this.setState({showUpdateCompanySuccessSnackbar: true});
                  this.refreshCompany();
                }}
              />
            )}
          </div>
        </TabPanel>
        <TabPanel value={tabIndex} index={1}>
          <Depots user={user} hideTitle />
        </TabPanel>
        <TabPanel value={tabIndex} index={2}>
          <Team user={user} hideTitle />
        </TabPanel>
        <Snackbar
          anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
          open={showUpdateCompanySuccessSnackbar}
          onClose={() =>
            this.setState({
              showUpdateCompanySuccessSnackbar: false,
            })
          }
          autoHideDuration={3000}
          message="Company updated successfully"
        />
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
