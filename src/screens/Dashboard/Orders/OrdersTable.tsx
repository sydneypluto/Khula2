import moment from 'moment';
import {_GetDefaultProfileImage, _NumberWithSpaces} from 'constants/index';
import TableContainer from '@material-ui/core/TableContainer';
import Paper from '@material-ui/core/Paper';
import Table from '@material-ui/core/Table';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import TableCell from '@material-ui/core/TableCell';
import TableBody from '@material-ui/core/TableBody';
import React, {useEffect} from 'react';
import {IFarmInputInvoice} from 'constants/interfaces';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import SearchIcon from '@material-ui/icons/Search';
import ImportExportIcon from '@material-ui/icons/ImportExport';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputBase,
  Select,
  TableFooter,
  TablePagination,
  Tooltip,
} from '@material-ui/core';
import {apiUPDATEINPUTORDERSTATUS} from 'constants/Api';
import TablePaginationActions from '@material-ui/core/TablePagination/TablePaginationActions';
import {useLocation} from 'react-router-dom';
import RefreshIcon from '@material-ui/icons/Refresh';

interface Row extends IFarmInputInvoice {
  depotName: string;
  farmerFullName: string;
  numInputs: number;
  formattedDate: string;
  currOrderStatusDescription: string;
  paymentStatus: string;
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
      row.invoiceNumber.toLowerCase().includes(searchTerm) ||
      row.depotName.toLowerCase().includes(searchTerm) ||
      row.farmerFullName.toLowerCase().includes(searchTerm) ||
      row.formattedDate.toLowerCase().includes(searchTerm) ||
      row.currOrderStatusDescription.toLowerCase().includes(searchTerm),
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

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

/**
 * Component displaying orders
 * @param {any} props
 * @return {any}
 */
export const OrdersTable = (props: {
  invoices: IFarmInputInvoice[];
  onInvoiceSelect: (invoice: IFarmInputInvoice) => any;
  onInvoiceChat: (invoice: IFarmInputInvoice) => any;
  onRefresh: () => any;
  isRefreshing: boolean;
}) => {
  const query = useQuery();
  const [hoverIndex, setHoverIndex] = React.useState(-1);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortField, setSortField] = React.useState('id');
  const [sortIsAscending, setSortIsAscending] = React.useState(false);
  const [filterField, setFilterField] = React.useState('');
  const [filterValue, setFilterValue] = React.useState({});

  useEffect(() => {
    if (query.get('paid') === '1') handleFilterToggle('isPaid', true);
    if (query.get('paid') === '0') handleFilterToggle('isPaid', false);
  }, []);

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

  const handleFilterToggle = (fieldName: string, fieldValue: any) => {
    if (filterField === fieldName && filterValue === fieldValue) {
      setFilterField('');
      setFilterValue('');
    } else {
      setFilterField(fieldName);
      setFilterValue(fieldValue);
    }
    setPage(0);
  };

  const formatDate = (date: Date): string => {
    return moment(date).format('YYYY-MM-DD');
  };

  const formatAmount = (amount: number): string => {
    return _NumberWithSpaces(amount);
  };

  const invoiceDate = (invoice: IFarmInputInvoice) => {
    return formatDate(new Date(parseInt(invoice.insertedDate)));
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

  const defaultRows: Row[] = props.invoices.map((invoice) => ({
    ...invoice,
    depotName: invoice.depot?.name || '',
    farmerFullName: invoice.farmer.name + ' ' + invoice.farmer.surname,
    numInputs: invoice.orders.length || 0,
    formattedDate: invoiceDate(invoice),
    currOrderStatusDescription: invoice.currOrderStatus.description,
    paymentStatus: invoice.isPaid ? 'Paid' : 'Unpaid',
  }));

  const rows = [defaultRows]
    .map((rows) => sortRows(rows, sortField, sortIsAscending))
    .map((rows) => filterRows(rows, filterField, filterValue))
    .map((rows) => searchRows(rows, searchTerm))[0];

  const uniqueDepots = props.invoices
    .map((invoice) => invoice.depot?.name)
    .filter((i) => !!i);
  const numDepots = new Set(uniqueDepots).size;
  const showDepotColumn = numDepots > 1;

  return (
    <div>
      <div className="orders-table-header-container">
        <Button
          variant="outlined"
          size="small"
          className="unselected-filter"
          onClick={() => props.onRefresh()}
        >
          {props.isRefreshing ? (
            <CircularProgress size={20} />
          ) : (
            <RefreshIcon />
          )}
        </Button>
        <Paper
          component="form"
          className="orders-table-search-container"
          variant="outlined"
        >
          <InputBase
            className="orders-table-search-input"
            placeholder="Search orders"
            onChange={(event) => handleSearchUpdate(event.target.value)}
          />
          <SearchIcon className="orders-table-search-icon " />
        </Paper>
        <div className="row">
          <Button
            variant="outlined"
            size="small"
            style={{marginRight: '0.5rem'}}
            className={
              filterField === 'deliveryType' && filterValue === 'Collection'
                ? 'selected-filter'
                : 'unselected-filter'
            }
            onClick={() => handleFilterToggle('deliveryType', 'Collection')}
          >
            Collection
          </Button>
          <Button
            variant="outlined"
            size="small"
            style={{marginRight: '0.5rem'}}
            className={
              filterField === 'deliveryType' && filterValue === 'Delivery'
                ? 'selected-filter'
                : 'unselected-filter'
            }
            onClick={() => handleFilterToggle('deliveryType', 'Delivery')}
          >
            Delivery
          </Button>
          <Button
            variant="outlined"
            size="small"
            style={{marginRight: '0.5rem'}}
            className={
              filterField === 'isPaid' && filterValue === true
                ? 'selected-filter'
                : 'unselected-filter'
            }
            onClick={() => handleFilterToggle('isPaid', true)}
          >
            Paid
          </Button>
          <Button
            variant="outlined"
            size="small"
            style={{marginRight: '0.5rem'}}
            className={
              filterField === 'isPaid' && filterValue === false
                ? 'selected-filter'
                : 'unselected-filter'
            }
            onClick={() => handleFilterToggle('isPaid', false)}
          >
            Unpaid
          </Button>
        </div>
      </div>
      <TableContainer
        component={(props) => (
          <Paper {...props} variant="outlined" square={false} />
        )}
      >
        <Table className="orders-table" aria-label="orders table" size="small">
          <TableHead>
            <TableRow>
              <SortableTableCell title="Order" sortField="id" />
              <SortableTableCell title="Date" sortField="formattedDate" />
              {showDepotColumn && (
                <SortableTableCell title="Depot" sortField="depotName" />
              )}
              <SortableTableCell title="Farmer" sortField="farmerFullName" />
              <SortableTableCell
                title="Payment&nbsp;Status"
                sortField="paymentStatus"
              />
              <SortableTableCell
                title="Delivery&nbsp;Type"
                sortField="deliveryType"
              />
              <SortableTableCell
                title="Order&nbsp;Status"
                sortField="currOrderStatusDescription"
              />
              {/* <SortableTableCell*/}
              {/*  title="Inputs"*/}
              {/*  sortField="numInputs"*/}
              {/*  rightAligned*/}
              {/* />*/}
              <SortableTableCell
                title="Total&nbsp;(R)"
                sortField="total"
                rightAligned
              />
              <TableCell align="right" />
              {/* icons*/}
            </TableRow>
          </TableHead>
          <TableBody>
            {(rowsPerPage > 0
              ? rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              : rows
            ).map((invoice, index) => (
              <TableRow
                key={invoice.id}
                className="order-row"
                onMouseEnter={() => setHoverIndex(index)}
                onMouseLeave={() => setHoverIndex(-1)}
              >
                <TableCell
                  component="th"
                  scope="row"
                  onClick={() => props.onInvoiceSelect(invoice)}
                >
                  {invoice.invoiceNumber}
                </TableCell>
                <TableCell onClick={() => props.onInvoiceSelect(invoice)}>
                  {invoiceDate(invoice)}
                </TableCell>
                {showDepotColumn && (
                  <TableCell onClick={() => props.onInvoiceSelect(invoice)}>
                    {invoice.depotName}
                  </TableCell>
                )}
                <TableCell onClick={() => props.onInvoiceSelect(invoice)}>
                  <div className="farmer-col">
                    <img
                      src={invoice.farmer.image || _GetDefaultProfileImage()}
                      alt={invoice.farmerFullName}
                    />
                    {invoice.farmerFullName}
                  </div>
                </TableCell>
                <TableCell onClick={() => props.onInvoiceSelect(invoice)}>
                  {invoice.paymentStatus}
                </TableCell>
                <TableCell onClick={() => props.onInvoiceSelect(invoice)}>
                  {invoice.deliveryType}
                </TableCell>
                <TableCell>
                  <OrderStatusSelect key={invoice.id} invoice={invoice} />
                </TableCell>
                {/* <TableCell*/}
                {/*  align="right"*/}
                {/*  onClick={() => props.onInvoiceSelect(invoice)}*/}
                {/* >*/}
                {/*  {invoice.orders.length}*/}
                {/* </TableCell>*/}
                <TableCell
                  align="right"
                  onClick={() => props.onInvoiceSelect(invoice)}
                >
                  {formatAmount(invoice.total)}
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Chat to farmer" aria-label="chat">
                    <IconButton
                      aria-label="chat"
                      size="small"
                      onClick={() => props.onInvoiceChat(invoice)}
                      className={hoverIndex !== index ? 'hidden' : ''}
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
    </div>
  );
};

/**
 * Component selector for order statuses
 * @param {any} props
 * @return {any}
 */
const OrderStatusSelect = (props: {invoice: IFarmInputInvoice}) => {
  const orderStatuses = props.invoice.orderStatus;
  const firstStatus =
    orderStatuses.find((item) => item.index === 0) ||
    props.invoice.orderStatus[0];
  const currStatus =
    orderStatuses.find((item) => item.status === 'IN_PROGRESS') ||
    props.invoice.orderStatus[0];
  const [orderStatus, setOrderStatus] = React.useState(
    currStatus ? currStatus : firstStatus,
  );
  const [tempOrderStatus, setTempOrderStatus] = React.useState(orderStatus);
  const [open, setOpen] = React.useState(false);

  const handleChange = (event: {target: {value: any}}) => {
    const selectedStatusIndex = parseInt(event.target.value);
    const selectedStatus = orderStatuses.find(
      (status) => status.index === selectedStatusIndex,
    );
    setTempOrderStatus(selectedStatus || orderStatus);
    setOpen(true);
  };

  const handleAccept = async () => {
    // noinspection UnnecessaryLocalVariableJS
    const currStatus = orderStatus;
    try {
      await apiUPDATEINPUTORDERSTATUS(props.invoice.id, tempOrderStatus.index);
      setOrderStatus(tempOrderStatus);
      setOpen(false);
    } catch (error) {
      alert('Error updating order status');
      console.error('Error updating order status: ', error);
      setOrderStatus(currStatus);
      setOpen(false);
    }
  };

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <div>
      <Select native value={orderStatus.index} onChange={handleChange}>
        {orderStatuses.map((status) => (
          <option key={status.index} value={status.index}>
            {status.description}
          </option>
        ))}
      </Select>
      <Dialog
        className="order-confirmation-dialog"
        disableEscapeKeyDown
        open={open}
        onClose={handleCancel}
      >
        <DialogTitle className="heading">
          {props.invoice.invoiceNumber} - Update order status
        </DialogTitle>
        <DialogContent className="body">
          Are you sure you want to update the order status?
        </DialogContent>
        <DialogActions>
          <Button className="cancel-button" onClick={handleCancel}>
            Cancel
          </Button>
          <Button className="accept-button" onClick={handleAccept}>
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};
