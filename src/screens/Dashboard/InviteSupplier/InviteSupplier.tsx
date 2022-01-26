import React from 'react';
import {
  IDepot,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {apiGETACTIVEDEPOTS} from 'constants/Api';
import {Typography} from '@material-ui/core';
import {connect} from 'react-redux';
import {
  InviteSupplierForm,
  InviteSupplierFormSubmission,
} from 'screens/Dashboard/InviteSupplier/InviteSupplierForm';

type InviteProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

class InviteSupplier extends React.Component<InviteProps> {
  state: {
    isLoading: boolean;
    depots: IDepot[];
  } = {
    isLoading: false,
    depots: [],
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGETACTIVEDEPOTS()
        .then((depots: IDepot[]) => {
          this.setState({depots, isLoading: false});
        })
        .catch((err) => {
          alert('Error loading depots. Please try again later');
          console.error(err);
          this.setState({depots: [], isLoading: false});
        });
    });
  }

  handleFormSubmission(submission: InviteSupplierFormSubmission) {}

  render() {
    const {isLoading, depots} = this.state;

    return (
      <div className="table-screen invite-supplier-container">
        <Typography variant="h5" className="page-title">
          Invite Supplier
        </Typography>
        <InviteSupplierForm
          user={this.props.user}
          depots={depots}
          isLoading={isLoading}
          onSubmit={(submission) => this.handleFormSubmission(submission)}
        />
      </div>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(InviteSupplier);
