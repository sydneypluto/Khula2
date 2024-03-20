import {HeaderConfig, Row} from 'components/Table/KhulaSupplierTable';
import {IWalletTransaction} from 'constants/interfaces';
import {_NumberWithSpaces} from 'constants/index';
import moment from 'moment/moment';

export const walletTableHeaders = (): HeaderConfig[] => [
  {
    field: 'formattedDate',
    title: 'Date',
    isSortable: true,
    isSearchable: true,
    isRightAligned: true,
  },
  {
    field: 'Description',
    title: 'Description',
    isSortable: false,
    isSearchable: true,
  },
  {
    field: 'Reference',
    title: 'Reference',
    isSortable: false,
    isSearchable: true,
  },
  {
    field: 'formattedAmount',
    title: 'Amount (R)',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'formattedBalance',
    title: 'Balance (R)',
    isSortable: true,
    isSearchable: true,
  },
];

export const walletTableRows = (transactions: IWalletTransaction[]): Row[] =>
  transactions.map((transaction, index) => ({
    ...transaction,
    id: index,
    formattedDate: moment(transaction.TransactionDate).format('YYYY-MM-DD'),
    formattedAmount: 'R ' + _NumberWithSpaces(transaction.Amount),
    formattedBalance: '',
  }));
