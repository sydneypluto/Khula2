import React, {useState} from 'react';
import {
  ISupplierCompanyProfile,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {CompanyForm} from 'components/CompanyForm/CompanyForm';
import {apiUpdateCompany} from 'constants/Api';
import {PermissionsService} from 'services/PermissionsService';
import {SupplierUserPermissions} from 'constants/index';

export function AddOrUpdateCompany(props: {
  user: ISupplierUserProfile;
  company?: ISupplierCompanyProfile;
  onUpdate: () => any;
  companyTab?: boolean;
}) {
  const permissions = new PermissionsService(props.user);
  const canWrite = permissions.hasPermission(
    SupplierUserPermissions.COMPANY_WRITE,
  );

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (company: ISupplierCompanyProfile) => {
    if (!canWrite) return;
    setIsLoading(true);
    apiUpdateCompany({
      ...company,
      id: undefined,
      companyId: company.id,
      mainSupplierId: props.user.mainSupplier!.id!,
      brandSupplierId: props.user.brand!.id!,
    })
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
        readonly={!canWrite}
      />
    </div>
  );
}
