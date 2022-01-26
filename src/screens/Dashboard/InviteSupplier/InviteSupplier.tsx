import React from 'react';
import {
  IFarmInputInvoice,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {apiGETDEPOTORDERS} from 'constants/Api';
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
  } = {
    isLoading: true,
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGETDEPOTORDERS(10)
        .then((invoices: IFarmInputInvoice[]) => {
          this.setState({invoices, isLoading: false});
        })
        .catch((err) => {
          alert('Error loading depot orders');
          console.error(err);
          this.setState({invoices: [], isLoading: false});
        });
    });
  }

  handleFormSubmission(submission: InviteSupplierFormSubmission) {}

  render() {
    const {isLoading} = this.state;

    return (
      <div className="table-screen invite-supplier-container">
        <Typography variant="h5" className="page-title">
          Invite Supplier
        </Typography>
        <InviteSupplierForm
          user={this.props.user}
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
