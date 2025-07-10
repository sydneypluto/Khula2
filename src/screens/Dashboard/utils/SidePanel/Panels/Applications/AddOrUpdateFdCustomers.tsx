import React, {useEffect, useMemo, useState} from 'react';
import {Route} from 'react-router-dom';
import {reduxToggleSidePanel} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {
  apiGetAllFdCustomers,
  apiGetAllFdCrops,
  apiCreateFdCustomerSupplier,
  apiDeleteCustomerSupplier,
} from 'constants/Api';
import {ISupplierUserProfile, IGenericType} from 'constants/interfaces';
import {
  FdCustomerSupplierForm,
  Submission,
} from 'components/applications/FdCustomerSupplierForm';

type Props = {
  user: ISupplierUserProfile;
  applicationId: number;
  initialLinks: any[];
};

const AddOrUpdateFdCustomers: React.FC<Props> = ({
  applicationId,
  initialLinks,
}) => {
  /* dropdown data */
  const [customers, setCustomers] = useState<{id: number; name: string}[]>([]);
  const [crops, setCrops] = useState<{id: number; name: string}[]>([]);

  /* ui state */
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  /* ① fetch dropdown lists once */
  useEffect(() => {
    Promise.all([apiGetAllFdCustomers(), apiGetAllFdCrops()]).then(
      ([cust = [], cr = []]) => {
        setCustomers(
          cust.map((c: IGenericType) => ({
            id: Number(c.id),
            name: c.name ?? '',
          })),
        );
        setCrops(
          cr.map((c: IGenericType) => ({
            id: Number(c.id),
            name: c.name ?? '',
          })),
        );
      },
    );
  }, []);

  /* ② map of existing pair-keys → DB row id */
  const existingPairId = useMemo(() => {
    const m = new Map<string, number>();
    initialLinks.forEach((row: any) =>
      m.set(`${row.customer.id}-${row.crop.id}`, Number(row.id)),
    );
    return m;
  }, [initialLinks]);

  const currentKeys = useMemo(
    () => new Set(existingPairId.keys()),
    [existingPairId],
  );

  /* ③ dedupe so each customer appears once in the UI */
  const defaultLinks = useMemo(() => {
    const map = new Map<number, {customerId: number; cropIds: number[]}>();
    initialLinks.forEach((row: any) => {
      const custId = Number(row.customer.id);
      if (!map.has(custId)) map.set(custId, {customerId: custId, cropIds: []});
      map.get(custId)!.cropIds.push(Number(row.crop.id));
    });
    return Array.from(map.values());
  }, [initialLinks]);

  /* helper */
  const close = () => reduxToggleSidePanel(false, null);

  /* ④ submit */
  const submit = async (data: Submission) => {
    setLoading(true);

    const desiredKeys = new Set<string>();
    data.links.forEach((l) =>
      l.cropIds.forEach((cid) => desiredKeys.add(`${l.customerId}-${cid}`)),
    );

    /* ---- creates ---- */
    const createOps: Promise<any>[] = [];
    desiredKeys.forEach((k) => {
      if (!currentKeys.has(k)) {
        const [customerId, cropId] = k.split('-').map(Number);
        createOps.push(
          apiCreateFdCustomerSupplier({
            applicationId: Number(applicationId),
            customerId: Number(customerId),
            cropId: Number(cropId),
          }),
        );
      }
    });

    /* ---- deletes ---- */
    const deleteOps: Promise<any>[] = [];
    currentKeys.forEach((k) => {
      if (!desiredKeys.has(k)) {
        const [customerId, cropId] = k.split('-').map(Number);
        deleteOps.push(
          apiDeleteCustomerSupplier({
            applicationId: Number(applicationId),
            customerId: Number(customerId),
            cropId: Number(cropId),
          }),
        );
      }
    });

    await Promise.allSettled([...createOps, ...deleteOps]);
    setSuccess(true);
    setLoading(false);
  };

  /* success splash */
  if (success) {
    return (
      <Route
        render={() => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">Primary customers updated</div>
            </div>
            <div className="btn-container">
              <button
                className="primary-btn"
                onClick={() => window.location.reload()}
              >
                Refresh
              </button>
            </div>
          </div>
        )}
      />
    );
  }

  /* render form */
  return (
    <FdCustomerSupplierForm
      customers={customers}
      crops={crops}
      defaultLinks={defaultLinks}
      isLoading={loading}
      submitButtonTitle="Save"
      onSubmit={submit}
      onCancel={close}
    />
  );
};

export default AddOrUpdateFdCustomers;
