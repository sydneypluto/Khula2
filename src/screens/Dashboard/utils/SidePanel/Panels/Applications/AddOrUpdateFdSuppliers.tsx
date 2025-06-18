import React, {useEffect, useMemo, useState} from 'react';
import {Route} from 'react-router-dom';
import {reduxToggleSidePanel} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {
  apiGetAllFdSuppliers,
  apiGetFarmerSuppliersByApplicationId,
  apiCreateFdFarmerSupplier,
} from 'constants/Api';
import {ISupplierUserProfile} from 'constants/interfaces';
import {
  FdFarmerSupplierForm,
  LinkInput,
  Submission,
} from 'components/applications/FdFarmerSupplierForm';

/* ───────── props ───────── */
type Props = {
  user: ISupplierUserProfile;
  applicationId: number;
  initialLinks: any[];
};

/* ───────── component ───────── */
const AddOrUpdateFdSuppliers: React.FC<Props> = ({
  applicationId,
  initialLinks,
}) => {
  /* dropdown list */
  const [suppliers, setSuppliers] = useState<
    {id: string; name: string; products: {id: number; name: string}[]}[]
  >([]);

  /* latest pair rows (row-per-pair) */
  const [rows, setRows] = useState<any[]>(initialLinks || []);

  /* ui */
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  /* 1️⃣ suppliers for dropdown */
  useEffect(() => {
    apiGetAllFdSuppliers()
      .then((list) => {
        const normalised =
          (list || []).map((s: any) => ({
            id: String(s.id),
            name: s.name,
            products: (s.products || []).map((p: any) => ({
              id: Number(p.id),
              name: p.name,
            })),
          })) ?? [];
        setSuppliers(normalised);
      })
      .catch((err) => console.error('💥 supplier fetch err', err));
  }, []);

  /* 2️⃣ latest supplier-product pairs */
  useEffect(() => {
    apiGetFarmerSuppliersByApplicationId(applicationId)
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setRows(data);
        } else {
          console.log('🔄 no rows returned – keeping initialLinks');
        }
      })
      .catch((err) => console.error('💥 pair fetch err', err));
  }, [applicationId]);

  /* 3️⃣ build helpers from rows */
  const pairIdMap = useMemo(() => {
    const m = new Map<string, number>();
    rows.forEach((r: any) =>
      m.set(`${r.supplierList.id}-${r.supplierProductList.id}`, Number(r.id)),
    );
    return m;
  }, [rows]);

  const defaultLinks: LinkInput[] = useMemo(() => {
    const map = new Map<string, Set<number>>();
    rows.forEach((r: any) => {
      const supId = String(r.supplierList.id);
      if (!map.has(supId)) map.set(supId, new Set<number>());
      map.get(supId)!.add(Number(r.supplierProductList.id));
    });
    const links = Array.from(map.entries()).map(([supplierId, set]) => ({
      supplierId,
      productIds: Array.from(set),
    }));
    return links;
  }, [rows]);

  /* 4️⃣ submit – create only *new* keys */
  const submit = async (data: Submission) => {
    setLoading(true);

    const createOps: Promise<any>[] = [];

    data.links.forEach((link) => {
      link.productIds.forEach((pid) => {
        const key = `${link.supplierId}-${pid}`;

        if (pairIdMap.has(key)) {
          return; // already exists
        }

        createOps.push(
          apiCreateFdFarmerSupplier({
            supplierId: Number(link.supplierId),
            supplierProductId: pid,
            applicationId,
          }),
        );
      });
    });

    await Promise.allSettled(createOps);
    setSuccess(true);
    setLoading(false);
  };

  /* helpers */
  const close = () => reduxToggleSidePanel(false, null);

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
              <div className="success-msg">Primary suppliers updated</div>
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

  return (
    <FdFarmerSupplierForm
      key={rows.length} // force rerender when rows arrive
      suppliers={suppliers}
      defaultLinks={defaultLinks}
      isLoading={loading}
      submitButtonTitle="Save"
      onSubmit={submit}
      onCancel={close}
    />
  );
};

export default AddOrUpdateFdSuppliers;
