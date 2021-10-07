import moment from 'moment';
import {_NumberWithSpaces} from 'constants/index';
import TableContainer from '@material-ui/core/TableContainer';
import Paper from '@material-ui/core/Paper';
import Table from '@material-ui/core/Table';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import TableCell from '@material-ui/core/TableCell';
import TableBody from '@material-ui/core/TableBody';
import React from 'react';
import {ISupportCustomer} from 'constants/interfaces';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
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

interface Row extends ISupportCustomer {
  farmerFullName: string;
  farmName: string;
  farmHectares: string;
  farmProvince: string;
  farmAddress: string;
  orderTotal: number;
  lastOrderDate: string;
  lastChatDate: string;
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
      row.farmerFullName.toLowerCase().includes(searchTerm) ||
      row.farmName.toLowerCase().includes(searchTerm) ||
      row.farmHectares.toLowerCase().includes(searchTerm) ||
      row.farmProvince.toLowerCase().includes(searchTerm) ||
      row.farmAddress.toLowerCase().includes(searchTerm),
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

/**
 * Component displaying customers
 * @param {any} props
 * @return {any}
 */
export const CustomersTable = (props: {
  isLoading: boolean;
  customers: ISupportCustomer[];
  onCustomerSelect: (customer: ISupportCustomer) => any;
  onCustomerChat: (customer: ISupportCustomer) => any;
  onRefresh: () => any;
  isRefreshing: boolean;
}) => {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortField, setSortField] = React.useState('farmerFullName');
  const [sortIsAscending, setSortIsAscending] = React.useState(true);
  const [filterField] = React.useState('');
  // const [filterField, setFilterField] = React.useState('');
  const [filterValue] = React.useState({});
  // const [filterValue, setFilterValue] = React.useState({});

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

  // const handleFilterToggle = (fieldName: string, fieldValue: any) => {
  //   if (filterField === fieldName && filterValue === fieldValue) {
  //     setFilterField('');
  //     setFilterValue('');
  //   } else {
  //     setFilterField(fieldName);
  //     setFilterValue(fieldValue);
  //   }
  //   setPage(0);
  // };

  const formatDate = (date: Date): string => {
    return moment(date).format('YYYY-MM-DD');
  };

  const formatAmount = (amount: number): string => {
    return _NumberWithSpaces(amount);
  };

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
          className="customers-table-col-heading"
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

  const defaultRows: Row[] = props.customers.map((customer) => ({
    ...customer,
    farmerFullName: customer.farmer.name + ' ' + customer.farmer.surname,
    farmName: customer.farmer.farm?.name || '',
    farmHectares: customer.farmer.farm?.sizeHectares || '',
    farmProvince: customer.farmer.farm?.province || '',
    farmAddress: customer.farmer.address || '',
    orderTotal: 105.5, // todo orderTotal
    lastOrderDate: formatDate(new Date()), // todo lastOrderDate
    lastChatDate: formatDate(customer.lastMessage.date),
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
          className="customers-table-header-container"
        />
        <Box mb={1} />
        <Skeleton variant="rect" height={600} style={{borderRadius: 8}} />
      </Box>
    );

  return (
    <Box>
      <Box className="customers-table-header-container">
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
          component="form"
          className="customers-table-search-container"
          variant="outlined"
        >
          <InputBase
            className="customers-table-search-input"
            placeholder="Search customers"
            onChange={(event) => handleSearchUpdate(event.target.value)}
          />
          <SearchIcon className="customers-table-search-icon " />
        </Paper>
        <Box className="row">
          {/* <FilterButton*/}
          {/*  filterField={'deliveryType'}*/}
          {/*  filterValue={'Collection'}*/}
          {/* />*/}
          {/* // todo filter drop down for provinces*/}
        </Box>
      </Box>
      <TableContainer
        component={(props) => (
          <Paper {...props} variant="outlined" square={false} />
        )}
      >
        <Table
          className="customers-table"
          aria-label="customers table"
          size="small"
        >
          <TableHead>
            <TableRow>
              <SortableTableCell title="Farmer" sortField="farmerFullName" />
              <SortableTableCell title="Farm" sortField="farmName" />
              <SortableTableCell title="Hectares" sortField="farmHectares" />
              <SortableTableCell title="Province" sortField="farmProvince" />
              <SortableTableCell title="Address" sortField="farmAddress" />
              <SortableTableCell
                title="Orders&nbsp;Total"
                sortField="orderTotal"
                rightAligned
              />
              <SortableTableCell
                title="Last&nbsp;Order"
                sortField="lastOrderDate"
              />
              <SortableTableCell
                title="Last&nbsp;Message"
                sortField="lastChatDate"
              />
              <TableCell align="right" />
              {/* icons*/}
            </TableRow>
          </TableHead>
          <TableBody>
            {(rowsPerPage > 0
              ? rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              : rows
            ).map((customer, index) => (
              <TableRow key={customer.farmer.id} className="customer-row">
                <TableCell onClick={() => props.onCustomerSelect(customer)}>
                  {customer.farmerFullName}
                </TableCell>
                <TableCell onClick={() => props.onCustomerSelect(customer)}>
                  {customer.farmName}
                </TableCell>
                <TableCell onClick={() => props.onCustomerSelect(customer)}>
                  {customer.farmHectares}
                </TableCell>
                <TableCell onClick={() => props.onCustomerSelect(customer)}>
                  {customer.farmProvince}
                </TableCell>
                <TableCell onClick={() => props.onCustomerSelect(customer)}>
                  {customer.farmAddress}
                </TableCell>
                <TableCell
                  align="right"
                  onClick={() => props.onCustomerSelect(customer)}
                >
                  {formatAmount(customer.orderTotal)}
                </TableCell>
                <TableCell onClick={() => props.onCustomerSelect(customer)}>
                  {customer.lastOrderDate}
                </TableCell>
                <TableCell onClick={() => props.onCustomerSelect(customer)}>
                  {customer.lastChatDate}
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Chat to farmer" aria-label="chat">
                    <IconButton
                      aria-label="chat"
                      size="small"
                      onClick={() => props.onCustomerChat(customer)}
                    >
                      <ChatBubbleOutlineIcon fontSize="inherit" />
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
