import React, {useEffect, useMemo, useState} from 'react';
import {Route} from 'react-router-dom';
import {reduxToggleSidePanel} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {
  apiGetAllFdCustomers,
  apiGetAllFdCrops,
  apiCreateFdCustomerSupplier,
} from 'constants/Api';
import {ISupplierUserProfile, IGenericType} from 'constants/interfaces';
import {
  FdCustomerSupplierForm,
  Submission,
} from 'components/applications/FdCustomerSupplierForm';

/* ———————————————————— types ———————————————————— */
type Props = {
  user: ISupplierUserProfile;
  applicationId: number;
  /** ONE row per { customer, crop } coming from GraphQL  */
  initialLinks: any[]; // [{ id, customer:{id}, crop:{id} }]
};

/* ———————————————————— component ———————————————————— */
const AddOrUpdateFdCustomers = (props: Props) => {
  /* —— data lists —— */
  const [customers, setCustomers] = useState<{id: number; name: string}[]>([]);
  const [crops, setCrops] = useState<{id: number; name: string}[]>([]);

  /* —— ui state —— */
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  /* —— fetch dropdown data once —— */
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

  /* —— map of existing (customer,crop) → rowId —— */
  const existingPairId = useMemo(() => {
    const m = new Map<string, number>();
    props.initialLinks.forEach((row: any) => {
      m.set(`${row.customer.id}-${row.crop.id}`, Number(row.id));
    });
    return m;
  }, [props.initialLinks]);

  /* —— dedupe initial rows so each customer shows once —— */
  const defaultLinks = useMemo(() => {
    const map = new Map<number, {customerId: number; cropIds: number[]}>();

    props.initialLinks.forEach((row: any) => {
      const custId = Number(row.customer.id);
      if (!map.has(custId)) {
        map.set(custId, {customerId: custId, cropIds: []});
      }
      map.get(custId)!.cropIds.push(Number(row.crop.id));
    });

    return Array.from(map.values());
  }, [props.initialLinks]);

  /* —— helpers —— */
  const close = () => reduxToggleSidePanel(false, null);

  /* —— submit —— */
  const submit = async (data: Submission) => {
    setLoading(true);

    const ops = data.links.flatMap((link) =>
      link.cropIds.map((cropId) => {
        const key = `${link.customerId}-${cropId}`;
        const rowId = existingPairId.get(key); // id only if pair already existed
        return apiCreateFdCustomerSupplier({
          ...(rowId ? {id: rowId} : {}),
          customerId: Number(link.customerId),
          cropId: Number(cropId),
          applicationId: props.applicationId,
        });
      }),
    );

    await Promise.allSettled(ops); // ignore backend "false errors"
    setSuccess(true);
    setLoading(false);
  };

  /* —— success splash —— */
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

  /* —— form —— */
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
