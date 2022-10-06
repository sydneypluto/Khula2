import React, {useState} from 'react';
import {ICompanyProfile, ISupplierUserProfile} from 'constants/interfaces';
import {CompanyForm} from 'components/CompanyForm/CompanyForm';
import {apiUpdateCompany} from 'constants/Api';
import {PermissionsService} from 'services/PermissionsService';
import {SupplierUserPermissions} from 'constants/index';

export function AddOrUpdateCompany(props: {
  user: ISupplierUserProfile;
  company?: ICompanyProfile;
  onUpdate: () => any;
  companyTab?: boolean;
}) {
  const permissions = new PermissionsService(props.user);
  const canUpdate = permissions.hasPermission(
    SupplierUserPermissions.COMPANY_WRITE,
  );

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (company: ICompanyProfile) => {
    if (!canUpdate) return;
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
    <div className="form-outer-container">
      <CompanyForm
        user={props.user}
        company={props.company}
        isLoading={isLoading}
        submitButtonTitle={'Update'}
        onSubmit={handleSubmit}
        readonly={!canUpdate}
      />
    </div>
  );
}
