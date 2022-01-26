import React, {useState} from 'react';
import {Paper, Snackbar} from '@material-ui/core';
import {ICompanyProfile, ISupplierUserProfile} from 'constants/interfaces';
import {CompanyForm} from 'components/CompanyForm/CompanyForm';

export function AddOrUpdateCompany(props: {
  user: ISupplierUserProfile;
  company?: ICompanyProfile;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [showUpdateSuccessSnackbar, setShowUpdateSuccessSnackbar] = useState(
    false,
  );

  const isAdding = !props.company;
  const isUpdating = !isAdding;

  const handleSubmit = (company: ICompanyProfile) => {
    setIsLoading(true);
    new Promise((resolve) => setTimeout(resolve, 2000))
      .then(() => isAdding && console.log('adding company'))
      .then(() => isUpdating && console.log('updating company'))
      .then(() => console.log({company}))
      .then(() => setShowUpdateSuccessSnackbar(true))
      .catch((err) => {
        alert('Failed to update company at the moment. Please try again later');
        console.error('Failed to update company', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <Paper variant="outlined" className="form-outer-container">
      <CompanyForm
        user={props.user}
        company={props.company}
        isLoading={isLoading}
        submitButtonTitle={'Update'}
        onSubmit={handleSubmit}
      />
      <Snackbar
        anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
        open={showUpdateSuccessSnackbar}
        onClose={() => setShowUpdateSuccessSnackbar(false)}
        autoHideDuration={3000}
        message="Company updated successfully"
      />
    </Paper>
  );
}
