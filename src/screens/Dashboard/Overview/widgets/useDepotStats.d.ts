import {IDepotStatistics} from 'constants/interfaces';

export type Period =
  | 'today'
  | 'yesterday'
  | 'thisWeek'
  | 'lastWeek'
  | 'thisMonth'
  | 'lastMonth'
  | 'allTime';

/** Aggregate statistics keyed by time period */
export interface IDepotStatsByPeriod {
  today?: IDepotStatistics;
  yesterday?: IDepotStatistics;
  thisWeek?: IDepotStatistics;
  lastWeek?: IDepotStatistics;
  thisMonth?: IDepotStatistics;
  lastMonth?: IDepotStatistics;
  allTime?: IDepotStatistics;
}

/* TEMP alias—remove once all callers updated */
export type DepotStatsByPeriod = IDepotStatsByPeriod;

/* typed signature that widgets import */
export default function lshUseDepotStats(): {
  loading: boolean;
  stats: IDepotStatsByPeriod;
};
