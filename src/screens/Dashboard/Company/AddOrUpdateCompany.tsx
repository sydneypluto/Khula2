import React, {useState} from 'react';
import {Paper} from '@material-ui/core';
import {ICompanyProfile, ISupplierUserProfile} from 'constants/interfaces';
import {CompanyForm} from 'components/CompanyForm/CompanyForm';
import {apiUpdateCompany} from 'constants/Api';

export function AddOrUpdateCompany(props: {
  user: ISupplierUserProfile;
  company?: ICompanyProfile;
  onUpdate: () => any;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (company: ICompanyProfile) => {
    setIsLoading(true);
    apiUpdateCompany(company)
      .then(props.onUpdate)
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
    </Paper>
  );
}
