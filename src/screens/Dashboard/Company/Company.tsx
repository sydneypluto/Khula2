import React from 'react';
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
    tabIndex: number;
  } = {
    tabIndex: 0,
  };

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
