import React from 'react';
import {IRouteScreenProps, ISupplierUserProfile} from 'constants/interfaces';
import {Typography} from '@material-ui/core';
import {connect} from 'react-redux';

type FundingProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

class Funding extends React.Component<FundingProps> {
  render() {
    return (
      <>
        <div className="table-screen funding-container">
          <Typography variant="h5" className="page-title">
            Funding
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
export default connect(mapStateToProps)(Funding);
