import React, {useEffect, useState} from 'react';
import {
  IGenericType,
  ISupplierCompanyProfile,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {CompanyForm} from 'components/CompanyForm/CompanyForm';
import {
  apiGetBankAccountTypes,
  apiGetBankTypes,
  apiUpdateCompany,
} from 'constants/Api';
import {PermissionsService} from 'services/PermissionsService';
import {SupplierUserPermissions} from 'constants/index';
import {Skeleton} from '@material-ui/lab';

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

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [bankTypes, setBankTypes] = useState<IGenericType[]>([]);
  const [bankAccountTypes, setBankAccountTypes] = useState<IGenericType[]>([]);

  useEffect(() => {
    setIsLoading(true);
    apiGetBankTypes()
      .then(setBankTypes)
      .then(apiGetBankAccountTypes)
      .then(setBankAccountTypes)
      .catch((error) => {
        alert('Failed to load bank information. Please try again later');
        console.error(error);
      })
      .finally(() => setIsLoading(false));
  }, [props.user]);

  const handleSubmit = (company: ISupplierCompanyProfile) => {
    if (!canWrite) return;
    setIsUpdating(true);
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
        setIsUpdating(false);
      });
  };

  if (isLoading)
    return (
      <div className="form-outer-container">
        <Skeleton height={600} />
      </div>
    );

  return (
    <div className="form-outer-container">
      <CompanyForm
        user={props.user}
        company={props.company}
        isLoading={isUpdating}
        submitButtonTitle={'Update'}
        onSubmit={handleSubmit}
        readonly={!canWrite}
        bankTypes={bankTypes}
        bankAccountTypes={bankAccountTypes}
      />
    </div>
  );
}
