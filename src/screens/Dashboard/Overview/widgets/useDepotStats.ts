import {useEffect, useState} from 'react';
import {apiGetDepotStatistics} from 'constants/Api';
import {IDepotStatistics} from 'constants/interfaces';

/* extra fields a few widgets expect -------------------------------- */
type IInvoiceExtras = {
  paidInvoicesTotal?: number;
  invoicesTotal?: number;
  quotesTotal?: number;
  inProgressInvoicesCount?: number;
};

export type IExtendedDepotStats = IDepotStatistics & IInvoiceExtras;

/* helpers ---------------------------------------------------------- */
const cache = new Map<string, IExtendedDepotStats>();

const toDate = (d: Date | string): Date =>
  d instanceof Date ? d : new Date(d);

const keyFor = (from: Date | string, to: Date | string) =>
  `${toDate(from).toISOString().slice(0, 10)}..${toDate(to)
    .toISOString()
    .slice(0, 10)}`;

/* hook ------------------------------------------------------------- */
/* eslint-disable-next-line @typescript-eslint/naming-convention */
export default function useDepotStats(
  fromRaw: Date | string,
  toRaw: Date | string,
): {loading: boolean; stats?: IExtendedDepotStats} {
  const from = toDate(fromRaw);
  const to = toDate(toRaw);
  const key = keyFor(from, to);

  const [stats, setStats] = useState<IExtendedDepotStats | undefined>();
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let alive = true;

    /* ---- immediate cache hit ------------------------------------ */
    if (cache.has(key)) {
      setStats(cache.get(key));
      setLoading(false);
      return; // nothing else to do
    }

    /* ---- otherwise, fetch & cache ------------------------------- */
    (async () => {
      setLoading(true);
      try {
        const raw = await apiGetDepotStatistics(from, to);

        const extras: IInvoiceExtras = {
          paidInvoicesTotal: raw.paidInvoicesTotal,
          invoicesTotal: raw.invoicesTotal,
          quotesTotal: raw.quotesTotal,
          inProgressInvoicesCount: (raw as any).inProgressInvoicesCount,
        };

        const merged = {...raw, ...extras};
        cache.set(key, merged);

        if (alive) setStats(merged);
      } finally {
        alive && setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [key, from, to]); // rerun whenever the date-range actually changes

  return {loading, stats};
}
