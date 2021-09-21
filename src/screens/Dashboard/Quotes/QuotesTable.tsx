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
import {FormattedQuotationStatus, IFarmInputQuote} from 'constants/interfaces';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import SearchIcon from '@material-ui/icons/Search';
import ImportExportIcon from '@material-ui/icons/ImportExport';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';
import RefreshIcon from '@material-ui/icons/Refresh';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  IconButton,
  InputBase,
  InputLabel,
  MenuItem,
  Select,
  TableFooter,
  TablePagination,
  Tooltip,
} from '@material-ui/core';
import TablePaginationActions from '@material-ui/core/TablePagination/TablePaginationActions';
import {Skeleton} from '@material-ui/lab';
import {useLocation} from 'react-router-dom';

interface Row extends IFarmInputQuote {
  depotName: string;
  farmerFullName: string;
  numInputs: number;
  formattedDate: string;
  formattedIsExpired: 'Active' | 'Expired';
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
      row.quoteNumber.toLowerCase().includes(searchTerm) ||
      row.depotName.toLowerCase().includes(searchTerm) ||
      row.farmerFullName.toLowerCase().includes(searchTerm) ||
      row.formattedDate.toLowerCase().includes(searchTerm) ||
      row.formattedState.toLowerCase().includes(searchTerm),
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
export const QuotesTable = (props: {
  isLoading: boolean;
  quotes: IFarmInputQuote[];
  onQuoteSelect: (quote: IFarmInputQuote) => any;
  onQuoteChat: (quote: IFarmInputQuote) => any;
  onRefresh: () => any;
  isRefreshing: boolean;
}) => {
  const query = useQuery();
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortField, setSortField] = React.useState('id');
  const [sortIsAscending, setSortIsAscending] = React.useState(false);
  const [filterField, setFilterField] = React.useState('formattedIsExpired');
  const [filterValue, setFilterValue] = React.useState('Active');
  const [stateFilters, setStateFilters] = React.useState<
    FormattedQuotationStatus[]
  >([]);

  useEffect(() => {
    if (query.get('rejected') === '1') setStateFilters(['Rejected']);
    if (query.get('accepted') === '1') setStateFilters(['Accepted']);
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

  const quoteDate = (quote: IFarmInputQuote) => {
    return formatDate(new Date(parseInt(quote.updateDate)));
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
      <TableCell
        onClick={() => handleSortUpdate(props.sortField)}
        align={props.rightAligned ? 'right' : 'left'}
      >
        <Button
          size="small"
          className="orders-table-col-heading"
          endIcon={getSortIcon(props.sortField)}
        >
          {props.title}
        </Button>
      </TableCell>
    );
  };

  const defaultRows: Row[] = props.quotes.map((quote) => ({
    ...quote,
    depotName: quote.depot?.name || '',
    farmerFullName: quote.farmer.name + ' ' + quote.farmer.surname,
    numInputs: quote.lineItems.length || 0,
    formattedDate: quoteDate(quote),
    formattedIsExpired: quote.isExpired ? 'Expired' : 'Active',
  }));

  const rows = [defaultRows]
    .map((rows) => sortRows(rows, sortField, sortIsAscending))
    .map((rows) => filterRows(rows, filterField, filterValue))
    .map((rows) => {
      if (!stateFilters?.length) return rows;
      return rows.filter((row) => stateFilters.includes(row.formattedState));
    })
    .map((rows) => searchRows(rows, searchTerm))[0];

  const uniqueDepots = props.quotes
    .map((invoice) => invoice.depot?.name)
    .filter((i) => !!i);
  const numDepots = new Set(uniqueDepots).size;
  const showDepotColumn = numDepots > 1;

  function StateFilterSelect() {
    const statuses: FormattedQuotationStatus[] = [
      'Rejected',
      'Pending',
      'In Review',
      'Pending Farmer Review',
      'Accepted',
    ];
    return (
      <FormControl
        className="select-filter"
        size="small"
        variant="outlined"
        style={{marginRight: '0.5rem'}}
      >
        <InputLabel id="quote-state-select-label">Status</InputLabel>
        <Select
          labelId="quote-state-select-label"
          id="quote-state-select"
          multiple
          label="Status"
          value={stateFilters}
          onChange={(event) => {
            setStateFilters(event.target.value as any);
            setPage(0);
          }}
        >
          {statuses.map((status) => (
            <MenuItem key={status} value={status}>
              {status}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  function FilterButton(props: {
    filterField: string;
    filterValue: string;
    isLastButton?: boolean;
  }) {
    return (
      <Button
        variant="outlined"
        size="small"
        style={!props.isLastButton ? {marginRight: '0.5rem'} : undefined}
        className={
          filterField === props.filterField && filterValue === props.filterValue
            ? 'selected-filter'
            : 'unselected-filter'
        }
        onClick={() => handleFilterToggle(props.filterField, props.filterValue)}
      >
        {props.filterValue}
      </Button>
    );
  }

  if (props.isLoading)
    return (
      <Box>
        <Skeleton
          variant="rect"
          height={40}
          style={{borderRadius: 8}}
          className="quotes-table-header-container"
        />
        <Box mb={1} />
        <Skeleton variant="rect" height={600} style={{borderRadius: 8}} />
      </Box>
    );

  return (
    <Box>
      <Box className="quotes-table-header-container">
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
          className="quotes-table-search-container"
          variant="outlined"
        >
          <InputBase
            className="quotes-table-search-input"
            placeholder="Search quotes"
            onChange={(event) => handleSearchUpdate(event.target.value)}
          />
          <SearchIcon className="quotes-table-search-icon " />
        </Paper>
        <Box className="row">
          <StateFilterSelect />
          <FilterButton
            filterField={'formattedIsExpired'}
            filterValue={'Active'}
          />
          <FilterButton
            filterField={'formattedIsExpired'}
            filterValue={'Expired'}
            isLastButton={true}
          />
        </Box>
      </Box>
      <TableContainer
        component={(props) => (
          <Paper {...props} variant="outlined" square={false} />
        )}
      >
        <Table className="quotes-table" aria-label="quotes table" size="small">
          <TableHead>
            <TableRow>
              <SortableTableCell title="Quote" sortField="id" />
              <SortableTableCell title="Date" sortField="formattedDate" />
              {showDepotColumn && (
                <SortableTableCell title="Depot" sortField="depotName" />
              )}
              <SortableTableCell title="Farmer" sortField="farmerFullName" />
              <SortableTableCell title="Status" sortField="formattedState" />
              <SortableTableCell
                title="Delivery&nbsp;Type"
                sortField="deliveryType"
              />
              <SortableTableCell
                title="Inputs"
                sortField="numInputs"
                rightAligned
              />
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
            ).map((quote, index) => (
              <TableRow key={quote.id} className="quote-row">
                <TableCell
                  component="th"
                  scope="row"
                  onClick={() => props.onQuoteSelect(quote)}
                >
                  {quote.quoteNumber}
                </TableCell>
                <TableCell onClick={() => props.onQuoteSelect(quote)}>
                  {quoteDate(quote)}
                </TableCell>
                {showDepotColumn && (
                  <TableCell onClick={() => props.onQuoteSelect(quote)}>
                    {quote.depotName}
                  </TableCell>
                )}
                <TableCell onClick={() => props.onQuoteSelect(quote)}>
                  <div className="farmer-col">
                    <img
                      src={quote.farmer.image || _GetDefaultProfileImage()}
                      alt={quote.farmerFullName}
                    />
                    {quote.farmerFullName}
                  </div>
                </TableCell>
                <TableCell onClick={() => props.onQuoteSelect(quote)}>
                  {quote.formattedState}
                </TableCell>
                <TableCell onClick={() => props.onQuoteSelect(quote)}>
                  {quote.deliveryType}
                </TableCell>
                <TableCell
                  align="right"
                  onClick={() => props.onQuoteSelect(quote)}
                >
                  {quote.lineItems.length}
                </TableCell>
                <TableCell
                  align="right"
                  onClick={() => props.onQuoteSelect(quote)}
                >
                  {formatAmount(quote.total)}
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Chat to farmer" aria-label="chat">
                    <IconButton
                      aria-label="chat"
                      size="small"
                      onClick={() => props.onQuoteChat(quote)}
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
