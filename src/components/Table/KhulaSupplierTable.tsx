import React, { ReactNode, useEffect } from 'react';
import ImportExportIcon from '@material-ui/icons/ImportExport';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputBase,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  TableBody,
} from '@material-ui/core';
import TableCell from '@material-ui/core/TableCell';
import { Skeleton } from '@material-ui/lab';
import RefreshIcon from '@material-ui/icons/Refresh';
import SearchIcon from '@material-ui/icons/Search';
import TableContainer from '@material-ui/core/TableContainer';
import TablePaginationActions from '@material-ui/core/TablePagination/TablePaginationActions';
import './KhulaSupplierTable.scss';

/** ---------------------------
 * Type Definitions
 * -------------------------- */
export type HeaderConfig = {
  field: string;
  title: string;
  isSortable?: boolean;
  sortField?: string;
  isSearchable?: boolean;
  searchField?: string;
  isRightAligned?: boolean;
  isCenterAligned?: boolean;
  maxWidth?: number;
  noWrap?: boolean;
  hidden?: boolean;
};

export type Row = {
  id: string | number;
  [field: string]: string | number | Date | undefined | ReactNode|any;
};

export type Filter = {
  field: string;
  value: any;
  title: string;
};

export type FilterGroup = { name: string; filters: Filter[] };
export type ActiveFilterState = { filterGroupId: string; filterIndex: number };

type FilterToApply = Filter & {
  filterGroupId: string;
};

/** ---------------------------
 * Main Component
 * -------------------------- */
export function KhulaSupplierTable(props: {
  headers: HeaderConfig[];
  rows: Row[];
  defaultSortField?: string;
  defaultSortIsAscending?: boolean;
  filtersGroups: FilterGroup[];
  defaultActiveFilters?: ActiveFilterState[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: () => any;
  onRowSelect: (row: Row) => any;
}) {
  const {
    headers,
    rows,
    filtersGroups,
    isLoading,
    isRefreshing,
    onRefresh,
    onRowSelect,
    defaultSortField,
    defaultSortIsAscending,
  } = props;

  // Pagination, sorting, filters, etc.
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortField, setSortField] = React.useState(defaultSortField);
  const [sortIsAscending, setSortIsAscending] = React.useState(
    defaultSortIsAscending !== false
  );
  const [activeFilters, setActiveFilters] = React.useState<ActiveFilterState[]>(
    props.defaultActiveFilters || []
  );

  // In case defaultActiveFilters changes from parent
  useEffect(() => {
    setActiveFilters(props.defaultActiveFilters || []);
  }, [props.defaultActiveFilters]);

  function handleChangePage(_event: any, newPage: number) {
    setPage(newPage);
  }

  function handleChangeRowsPerPage(e: any) {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  }

  function handleSearchUpdate(searchTerm: string) {
    setSearchTerm(searchTerm);
    setPage(0);
  }

  function handleSortUpdate(newSortField: string) {
    const newSortIsAscending =
      newSortField === sortField ? !sortIsAscending : false;

    setSortField(newSortField);
    setSortIsAscending(newSortIsAscending);
    setPage(0);
  }

  function handleFiltersUpdate(
    filterGroupId: string,
    activeIndexes: number[]
  ) {
    const otherActiveFiltersGroups = activeFilters.filter(
      (filter) => filter.filterGroupId !== filterGroupId
    );
    const currActiveFilterGroup: ActiveFilterState[] = activeIndexes.map(
      (filterIndex) => ({
        filterGroupId,
        filterIndex,
      })
    );
    setActiveFilters([...otherActiveFiltersGroups, ...currActiveFilterGroup]);
    setPage(0);
  }

  const getAllActiveFilters = (): FilterToApply[] => {
    return activeFilters
      .map((state) => {
        const filterGroup = filtersGroups.find(
          (fg) => fg.name === state.filterGroupId
        );
        if (!filterGroup) return undefined;
        return {
          filterGroupId: filterGroup.name,
          ...filterGroup.filters[state.filterIndex],
        };
      })
      .filter((f) => !!f) as FilterToApply[];
  };

  const getActiveFilterIndexesForFilterGroup = (
    filterGroupId: string
  ): number[] => {
    return activeFilters
      .filter((state) => state.filterGroupId === filterGroupId)
      .map((state) => state.filterIndex);
  };

  function getSortIcon(field: string) {
    if (sortField !== field) return <ImportExportIcon />;
    else if (sortIsAscending) return <ArrowUpwardIcon />;
    else return <ArrowDownwardIcon />;
  }

  // 1) search, 2) filter, 3) sort
  const processedRows = sortRows(
    filterRows(searchRows(headers, rows, searchTerm), getAllActiveFilters()),
    sortField,
    sortIsAscending
  );

  // if loading, show skeleton
  if (isLoading) {
    return (
      <Box className="khula-supplier-table-container">
        <Skeleton
          variant="rect"
          height={40}
          style={{ borderRadius: 8 }}
          className="khula-supplier-table-header-container"
        />
        <Box mb={1} />
        <Skeleton variant="rect" height={600} style={{ borderRadius: 8 }} />
      </Box>
    );
  }

  // Paginate final set
  const displayedRows =
    rowsPerPage > 0
      ? processedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
      : processedRows;

  return (
    <Box className="khula-supplier-table-container">
      {/** We do NOT wrap in Paper or use variant="outlined" */}
      <TableContainer className="khula-supplier-table-wrap">
        <Table className="khula-supplier-table" size="small">
          <TableHead>
            <TableRow className="khula-supplier-table-header-container">
              {headers
                .filter((header) => !header.hidden)
                .map((header) =>
                  header.isSortable ? (
                    <SortableTableCell
                      key={header.field}
                      title={header.title}
                      sortField={header.field}
                      alignment={
                        header.isCenterAligned
                          ? 'center'
                          : header.isRightAligned
                            ? 'right'
                            : 'left'
                      }
                      icon={getSortIcon(header.sortField || header.field)}
                      onToggle={() =>
                        handleSortUpdate(header.sortField || header.field)
                      }
                    />
                  ) : (
                    <TableCell
                      key={header.field}
                      align={
                        header.isCenterAligned
                          ? 'center'
                          : header.isRightAligned
                            ? 'right'
                            : 'left'
                      }
                    >
                      {header.title}
                    </TableCell>
                  )
                )}
            </TableRow>
          </TableHead>
          <TableBody>
            {displayedRows.map((row) => (
              <TableRow
                key={(row.idFormatted as string) || row.id}
                className="khula-supplier-table-row"
              >
                {headers
                  .filter((header) => !header.hidden)
                  .map((header) => (
                    <TableCell
                      key={header.field}
                      align={header.isRightAligned ? 'right' : 'left'}
                      style={{
                        ...(header.maxWidth && { maxWidth: header.maxWidth }),
                        ...(header.noWrap && { whiteSpace: 'nowrap' }),
                      }}
                      onClick={() =>
                        // ignores on click event for React node cells
                        !React.isValidElement(row[header.field])
                          ? onRowSelect(row)
                          : null
                      }
                    >
                      {/* @ts-ignore */}
                      {row[header.field]}
                    </TableCell>
                  ))}
              </TableRow>
            ))}
          </TableBody>
          {/** Footer with pagination */}
          <TableFooter>
            <TableRow>
              <TablePagination
                rowsPerPageOptions={[5, 10, 20, { label: 'All', value: -1 }]}
                colSpan={9}
                count={processedRows.length}
                rowsPerPage={rowsPerPage}
                page={page}
                SelectProps={{
                  inputProps: { 'aria-label': 'rows per page' },
                  native: true,
                }}
                onChangePage={handleChangePage}
                onChangeRowsPerPage={handleChangeRowsPerPage}
                ActionsComponent={TablePaginationActions}
              />
            </TableRow>
          </TableFooter>
        </Table>
      </TableContainer>
    </Box>
  );
}

/** ---------------------------
 * Helpers: search, filter, sort
 * -------------------------- */
function searchRows(
  headers: HeaderConfig[],
  rows: Row[],
  searchTerm: string
): Row[] {
  if (!searchTerm) return rows;
  searchTerm = searchTerm.toLowerCase();

  const searchFields = headers
    .filter((header) => header.isSearchable)
    .map((header) => header.searchField || header.field);

  const rowIsEligible = (row: Row, searchTerm: string) => {
    return searchFields.some((field) =>
      row[field]?.toString().toLowerCase().includes(searchTerm)
    );
  };

  return rows.filter((row) => rowIsEligible(row, searchTerm));
}

function filterRows(rows: Row[], activeFilters: FilterToApply[]): Row[] {
  if (!activeFilters?.length) return rows;

  const rowIsEligible = (row: Row, activeFilters: FilterToApply[]) => {
    const groupIds = activeFilters.map((filter) => filter.filterGroupId);
    const uniqueGroupIds = Array.from(new Set(groupIds));

    // row must match every active filter group
    return uniqueGroupIds.every((groupId) => {
      return activeFilters
        .filter((filter) => filter.filterGroupId === groupId)
        .some((filter) => row[filter.field] == filter.value);
    });
  };

  return rows.filter((row) => rowIsEligible(row, activeFilters));
}

function sortRows(
  rows: Row[],
  field?: string,
  isAsc?: boolean
): Row[] {
  if (!field) return rows;
  if (!rows?.length) return rows;

  // ignore trying to sort React nodes
  if (React.isValidElement(rows[0][field])) return rows;

  const compare = (a: Row, b: Row) => {
    const aValue = a[field]?.toString() ?? '';
    const bValue = b[field]?.toString() ?? '';

    if (aValue < bValue) return -1;
    if (aValue > bValue) return 1;
    return 0;
  };

  let sorted = rows.sort(compare);
  if (!isAsc) sorted = sorted.reverse();
  return sorted;
}

/** ---------------------------
 * SortableTableCell
 * -------------------------- */
function SortableTableCell(props: {
  title: string;
  sortField: string;
  alignment?: 'left' | 'right' | 'center';
  icon: ReactNode;
  onToggle: () => any;
}) {
  return (
    <TableCell
      onClick={props.onToggle}
      align={props.alignment || 'left'}
      style={{ cursor: 'pointer' }}
    >
      <Button
        size="small"
        className="khula-supplier-table-col-heading"
        endIcon={props.icon}
        style={{ justifyContent: props.alignment }}
      >
        {props.title}
      </Button>
    </TableCell>
  );
}

/** ---------------------------
 * FilterSelect
 * -------------------------- */
function FilterSelect(props: {
  name: string;
  filters: Filter[];
  activeFilterIndexes: number[];
  onActiveFilterIndexesChange: (activeFilterIndices: number[]) => any;
  noPadding?: boolean;
}) {
  const { name, filters, activeFilterIndexes } = props;

  function handleChange(event: React.ChangeEvent<{ value: unknown }>) {
    props.onActiveFilterIndexesChange(event.target.value as number[]);
  }

  return (
    <FormControl
      className="select-filter"
      size="small"
      variant="outlined"
      style={!props.noPadding ? { marginRight: '0.5rem' } : undefined}
    >
      <InputLabel id={`${name}-filter-label`}>{name}</InputLabel>
      <Select
        labelId={`${name}-filter-label`}
        id={`${name}-filter`}
        multiple
        label={name}
        value={activeFilterIndexes}
        onChange={handleChange}
      >
        {filters.map((filter, index) => (
          <MenuItem key={index} value={index}>
            {filter.title}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
