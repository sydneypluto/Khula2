import React from 'react';
import {IRouteScreenProps, ISupplierUserProfile} from 'constants/interfaces';
import {Typography} from '@material-ui/core';
import {connect} from 'react-redux';

type ProgramsProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

class Programs extends React.Component<ProgramsProps> {
  render() {
    return (
      <>
        <div className="table-screen programs-container">
          <Typography variant="h5" className="page-title">
            Programs
          </Typography>
        </div>
      </>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Programs);
