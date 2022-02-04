import React from 'react';
import {
  IDepot,
  IGenericResponse,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {
  apiGETACTIVEDEPOTS,
  apiOnboardSupplier,
  OnboardSupplierInput,
} from 'constants/Api';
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
    isSuccess: boolean;
  } = {
    isLoading: false,
    depots: [],
    isSuccess: false,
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

  handleFormSubmission(submission: InviteSupplierFormSubmission) {
    this.setState({isLoading: true}, () => {
      const input: OnboardSupplierInput = {
        company: submission.company,
        depots: [submission.defaultDepot],
        adminUser: submission.adminUser,
      };
      apiOnboardSupplier(input)
        .then((response: IGenericResponse) => {
          this.setState({isSuccess: response.success});
          if (!response.success) alert(response.message);
        })
        .catch((err) => {
          alert('Error creating supplier. Please try again later');
          console.error(err);
        })
        .finally(() => this.setState({isLoading: false}));
    });
  }

  handleFormReset() {
    this.setState({isSuccess: false});
  }

  render() {
    const {isLoading, depots, isSuccess} = this.state;

    return (
      <div className="table-screen invite-supplier-container">
        <Typography variant="h5" className="page-title">
          Onboard Supplier
        </Typography>
        <InviteSupplierForm
          user={this.props.user}
          depots={depots}
          isLoading={isLoading}
          onSubmit={(submission) => this.handleFormSubmission(submission)}
          isSuccess={isSuccess}
          onReset={() => this.handleFormReset()}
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
