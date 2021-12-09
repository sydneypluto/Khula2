import {_ToTitleCase} from 'constants/index';
import TableContainer from '@material-ui/core/TableContainer';
import Paper from '@material-ui/core/Paper';
import Table from '@material-ui/core/Table';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import TableCell from '@material-ui/core/TableCell';
import TableBody from '@material-ui/core/TableBody';
import React from 'react';
import {IDepot} from 'constants/interfaces';
import SearchIcon from '@material-ui/icons/Search';
import ImportExportIcon from '@material-ui/icons/ImportExport';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputBase,
  TableFooter,
  TablePagination,
  Tooltip,
} from '@material-ui/core';
import TablePaginationActions from '@material-ui/core/TablePagination/TablePaginationActions';
import RefreshIcon from '@material-ui/icons/Refresh';
import {Skeleton} from '@material-ui/lab';
import EditIcon from '@material-ui/icons/Edit';
import DeleteOutlineIcon from '@material-ui/icons/DeleteOutline';

interface Row extends IDepot {
  formattedAddress: string;
  formattedLatLong: string;
}

const sortRows = (rowsToSort: Row[], fieldName: string, isAsc: boolean) => {
  const compare = (a: any, b: any) => {
    if (a[fieldName] < b[fieldName]) return -1;
    if (a[fieldName] > b[fieldName]) return 1;
    return 0;
  };

  let sorted = rowsToSort.sort(compare);
  if (!isAsc) sorted = sorted.reverse();
  return sorted;
};

const searchRows = (allRows: Row[], searchTerm: string) => {
  if (!searchTerm) return allRows;
  searchTerm = searchTerm.toLowerCase();
  return allRows.filter(
    (row) =>
      row.name.toLowerCase().includes(searchTerm) ||
      row.contact.toLowerCase().includes(searchTerm) ||
      row.phone.toLowerCase().includes(searchTerm) ||
      row.formattedAddress.toLowerCase().includes(searchTerm),
  );
};

const filterRows = (
  allRows: Row[],
  filterField?: string,
  filterValue?: any,
) => {
  if (!filterField) return allRows;
  // @ts-ignore
  return allRows.filter((row) => row[filterField] === filterValue);
};

export const DepotsTable = (props: {
  isLoading: boolean;
  depots: IDepot[];
  onDepotSelect: (depot: IDepot) => any;
  onDepotRemove: (depot: IDepot) => any;
  onRefresh: () => any;
  isRefreshing: boolean;
}) => {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortField, setSortField] = React.useState('name');
  const [sortIsAscending, setSortIsAscending] = React.useState(false);
  const [filterField] = React.useState('');
  const [filterValue] = React.useState({});

  const handleSearchUpdate = (searchTerm: string) => {
    setSearchTerm(searchTerm);
    setPage(0);
  };

  const handleChangePage = (event: any, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: any) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSortUpdate = (newSortField: string) => {
    const newSortIsAscending =
      newSortField === sortField ? !sortIsAscending : false;

    setSortField(newSortField);
    setSortIsAscending(newSortIsAscending);
    setPage(0);
  };

  // const handleFilterToggle = useCallback(
  //   (fieldName: string, fieldValue: any) => {
  //     if (filterField === fieldName && filterValue === fieldValue) {
  //       setFilterField('');
  //       setFilterValue('');
  //     } else {
  //       setFilterField(fieldName);
  //       setFilterValue(fieldValue);
  //     }
  //     setPage(0);
  //   },
  //   [filterField, filterValue],
  // );

  const getSortIcon = (field: string) => {
    if (sortField !== field) return <ImportExportIcon />;
    else if (sortIsAscending) return <ArrowUpwardIcon />;
    else return <ArrowDownwardIcon />;
  };

  const SortableTableCell = (props: {
    title: string;
    sortField: string;
    rightAligned?: boolean;
  }) => {
    return (
      <TableCell onClick={() => handleSortUpdate(props.sortField)}>
        <Button
          size="small"
          className="orders-table-col-heading"
          endIcon={getSortIcon(props.sortField)}
          style={{
            ...(props.rightAligned && {
              justifyContent: 'flex-end',
              marginLeft: 0,
            }),
          }}
        >
          {props.title}
        </Button>
      </TableCell>
    );
  };

  const formattedDepotAddress = (depot: IDepot) => {
    return [
      depot.address1,
      depot.address2,
      depot.address3,
      depot.address4,
      depot.address5,
    ]
      .filter((line) => !!line)
      .map((line) => _ToTitleCase(line))
      .join(', ');
  };

  const defaultRows: Row[] = props.depots.map((depot) => ({
    ...depot,
    formattedAddress: formattedDepotAddress(depot),
    formattedLatLong: `${depot.latitude}, ${depot.longitude}`,
  }));

  const rows = [defaultRows]
    .map((rows) => sortRows(rows, sortField, sortIsAscending))
    .map((rows) => filterRows(rows, filterField, filterValue))
    .map((rows) => searchRows(rows, searchTerm))[0];

  // function FilterButton(props: {
  //   filterField: string;
  //   filterValue: string;
  //   isLastButton?: boolean;
  // }) {
  //   return (
  //     <Button
  //       variant="outlined"
  //       size="small"
  //       style={!props.isLastButton ? {marginRight: '0.5rem'} : undefined}
  //       className={
  //         filterField === props.filterField && filterValue === props.filterValue
  //           ? 'selected-filter'
  //           : 'unselected-filter'
  //       }
  //       onClick={() => handleFilterToggle(props.filterField, props.filterValue)}
  //     >
  //       {props.filterValue}
  //     </Button>
  //   );
  // }

  if (props.isLoading)
    return (
      <Box>
        <Skeleton
          variant="rect"
          height={40}
          style={{borderRadius: 8}}
          className="orders-table-header-container"
        />
        <Box mb={1} />
        <Skeleton variant="rect" height={600} style={{borderRadius: 8}} />
      </Box>
    );

  return (
    <Box>
      <Box className="orders-table-header-container">
        <Button
          variant="outlined"
          size="small"
          className="unselected-filter"
          onClick={() => props.onRefresh()}
        >
          {props.isRefreshing ? (
            <CircularProgress size={20} thickness={6} />
          ) : (
            <RefreshIcon />
          )}
        </Button>
        <Paper
          className="orders-table-search-container"
          variant="outlined"
          // todo remove marginRight on search if filter buttons
          style={{marginRight: '-0.2rem'}}
        >
          <InputBase
            className="orders-table-search-input"
            placeholder="Search depots"
            autoFocus
            onChange={(event) => handleSearchUpdate(event.target.value)}
          />
          <SearchIcon className="orders-table-search-icon " />
        </Paper>
        <Box className="row">
          {/* <FilterButton*/}
          {/*  filterField={'deliveryType'}*/}
          {/*  filterValue={'Collection'}*/}
          {/* />*/}
          {/* <FilterButton filterField={'deliveryType'} filterValue={'Delivery'} />*/}
          {/* <FilterButton filterField={'paymentStatus'} filterValue={'Paid'} />*/}
          {/* <FilterButton*/}
          {/*  filterField={'paymentStatus'}*/}
          {/*  filterValue={'Unpaid'}*/}
          {/*  isLastButton={true}*/}
          {/* /> */}
        </Box>
      </Box>
      <TableContainer
        component={(props) => (
          <Paper {...props} variant="outlined" square={false} />
        )}
      >
        <Table className="orders-table" aria-label="orders table" size="small">
          <TableHead>
            <TableRow>
              <SortableTableCell title="Depot" sortField="id" />
              <SortableTableCell title="Name" sortField="name" />
              <SortableTableCell title="Contact Name" sortField="contact" />
              <TableCell>Contact Phone</TableCell>
              <SortableTableCell title="Address" sortField="formattedAddress" />
              {/* icons*/}
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {(rowsPerPage > 0
              ? rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              : rows
            ).map((depot, index) => (
              <TableRow key={depot.id} className="order-row">
                <TableCell
                  component="th"
                  scope="row"
                  onClick={() => props.onDepotSelect(depot)}
                >
                  {depot.id}
                </TableCell>
                <TableCell onClick={() => props.onDepotSelect(depot)}>
                  {depot.name}
                </TableCell>
                <TableCell onClick={() => props.onDepotSelect(depot)}>
                  {depot.contact}
                </TableCell>
                <TableCell onClick={() => props.onDepotSelect(depot)}>
                  {depot.phone}
                </TableCell>
                <TableCell
                  onClick={() => props.onDepotSelect(depot)}
                  style={{maxWidth: 200}}
                >
                  {depot.formattedAddress}
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit depot" aria-label="edit depot">
                    <IconButton
                      aria-label="edit depot"
                      size="small"
                      onClick={() => props.onDepotSelect(depot)}
                    >
                      <EditIcon fontSize="inherit" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Remove depot" aria-label="remove depot">
                    <IconButton
                      aria-label="remove depot"
                      size="small"
                      onClick={() => props.onDepotRemove(depot)}
                      style={{color: 'red', marginLeft: 20}}
                    >
                      <DeleteOutlineIcon fontSize="inherit" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TablePagination
                rowsPerPageOptions={[5, 10, 20, {label: 'All', value: -1}]}
                colSpan={9}
                count={rows.length}
                rowsPerPage={rowsPerPage}
                page={page}
                SelectProps={{
                  inputProps: {'aria-label': 'rows per page'},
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
};
