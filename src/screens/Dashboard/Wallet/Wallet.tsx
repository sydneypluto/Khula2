import React from 'react';
import {connect} from 'react-redux';
import {ISupplierUserProfile, IWalletStatement} from 'constants/interfaces';
import {Box, Button, Snackbar, Typography} from '@material-ui/core';
import {KhulaSupplierTable} from 'components/Table/KhulaSupplierTable';
import {
  walletTableHeaders,
  walletTableRows,
} from 'screens/Dashboard/Wallet/WalletTableSetup';
import moment, {Moment} from 'moment/moment';
import MomentUtils from '@date-io/moment';
import {
  KeyboardDatePicker,
  MuiPickersUtilsProvider,
} from '@material-ui/pickers';
import {_NumberWithSpaces} from 'constants/index';
import {WalletWithdrawDialog} from 'screens/Dashboard/Wallet/WalletWithdrawDialog';

type WalletProps = {
  user: ISupplierUserProfile;
  hideTitle?: boolean;
};

class Wallet extends React.Component<WalletProps> {
  state: {
    isLoading: boolean;
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
    showWithdrawDialog: boolean;
    showWithdrawSuccessSnackbar: boolean;
    statement?: IWalletStatement;
    startDate: Moment;
    endDate: Moment;
  } = {
    isLoading: true,
    isRefreshing: false,
    showRefreshedSnackbar: false,
    showWithdrawDialog: false,
    showWithdrawSuccessSnackbar: false,
    statement: undefined,
    startDate: moment().subtract(30, 'days'),
    endDate: moment(),
  };

  componentDidMount() {
    const {startDate, endDate} = this.state;
    this.setState({isLoading: true}, () => {
      this.getStatement(startDate, endDate)
        .then((statement) => {
          this.setState({statement, isLoading: false});
        })
        .catch((err) => {
          alert(
            'Failed to load statement at the moment. Please try again later',
          );
          console.error(err);
          this.setState({statement: undefined, isLoading: false});
        });
    });
  }

  refreshWallet(startDate: Moment | null, endDate: Moment | null) {
    this.setState({isRefreshing: true}, () => {
      this.getStatement(
        this.state.startDate || startDate,
        this.state.endDate || endDate,
      )
        .then((statement) => {
          this.setState({
            statement,
            isRefreshing: false,
            showRefreshedSnackbar: true,
          });
        })
        .catch((err) => {
          alert(
            'Failed to load statement at the moment. Please try again later',
          );
          console.error(err);
          this.setState({
            statement: undefined,
            isRefreshing: false,
          });
        });
    });
  }

  getStatement(startDate: Moment, endDate: Moment): Promise<IWalletStatement> {
    // todo getStatement
    return new Promise((resolve) => setTimeout(resolve, 3000)).then(() => {
      const statement: IWalletStatement = {
        accountNumber: '0983728877',
        fromDate: startDate.toISOString(),
        toDate: endDate.toISOString(),
        AccountBalance: 1031006.4892,
        AvailableBalance: 985113.0767,
        OutstandingRequisitions: '',
        Statement: [
          {
            TransactionDate: moment().subtract(1, 'days').toISOString(),
            SyncDate: moment().subtract(1, 'days').toISOString(),
            Description: 'Transaction 1 Description',
            Reference: 'Transaction 1 Reference',
            SupplierBankReference: 'Transaction 1 Bank Reference',
            Amount: 100,
          },
          {
            TransactionDate: moment().subtract(2, 'days').toISOString(),
            SyncDate: moment().subtract(2, 'days').toISOString(),
            Description: 'Transaction 2 Description',
            Reference: 'Transaction 2 Reference',
            SupplierBankReference: 'Transaction 2 Bank Reference',
            Amount: 200,
          },
          {
            TransactionDate: moment().subtract(3, 'days').toISOString(),
            SyncDate: moment().subtract(3, 'days').toISOString(),
            Description: 'Transaction 3 Description',
            Reference: 'Transaction 3 Reference',
            SupplierBankReference: 'Transaction 3 Bank Reference',
            Amount: 300,
          },
          {
            TransactionDate: moment().subtract(4, 'days').toISOString(),
            SyncDate: moment().subtract(4, 'days').toISOString(),
            Description: 'Transaction 4 Descripion',
            Reference: 'Transaction 4 Reference',
            SupplierBankReference: 'Transaction 4 Bank Reference',
            Amount: 400,
          },
          {
            TransactionDate: moment().subtract(5, 'days').toISOString(),
            SyncDate: moment().subtract(5, 'days').toISOString(),
            Description: 'Transaction 5 Description',
            Reference: 'Transaction 5 Reference',
            SupplierBankReference: 'Transaction 5 Bank Reference',
            Amount: 500,
          },
          {
            TransactionDate: moment().subtract(6, 'days').toISOString(),
            SyncDate: moment().subtract(6, 'days').toISOString(),
            Description: 'Transaction 6 Description',
            Reference: 'Transaction 6 Reference',
            SupplierBankReference: 'Transaction 6 Bank Reference',
            Amount: 600,
          },
        ],
      };
      return statement;
    });
  }

  handleSetStartDate(startDate: Moment | null) {
    this.setState({startDate});
    this.refreshWallet(startDate, this.state.endDate);
  }

  handleSetEndDate(endDate: Moment | null) {
    this.setState({endDate});
    this.refreshWallet(this.state.startDate, endDate);
  }

  render() {
    const {
      statement,
      isLoading,
      isRefreshing,
      showRefreshedSnackbar,
      showWithdrawDialog,
      showWithdrawSuccessSnackbar,
      startDate,
      endDate,
    } = this.state;

    return (
      <Box className="table-screen wallet-container">
        {!this.props.hideTitle && (
          <Typography variant="h5" className="page-title">
            Wallet
          </Typography>
        )}

        <Box className="balances-container">
          <div>
            <Typography variant="body2">Opening Balance:</Typography>
            <Typography variant="body2">Closing Balance:</Typography>
          </div>
          <div>
            <Typography variant="body2" align="right">
              {/* // todo how to get opening balance*/}R{' '}
              {statement ? _NumberWithSpaces(statement.AccountBalance) : ''}
            </Typography>
            <Typography variant="body2" align="right">
              {/* // todo how to get closing balance*/}R{' '}
              {statement ? _NumberWithSpaces(statement.AvailableBalance) : ''}
            </Typography>
          </div>
        </Box>

        <MuiPickersUtilsProvider utils={MomentUtils}>
          <Box className="actions-row">
            <KeyboardDatePicker
              autoOk
              variant="inline"
              inputVariant="outlined"
              label="Start Date"
              format="DD/MM/yyyy"
              value={startDate}
              onChange={(date) => this.handleSetStartDate(date)}
              className={'date-picker'}
              size="small"
            />
            <KeyboardDatePicker
              autoOk
              variant="inline"
              inputVariant="outlined"
              label="End Date"
              format="DD/MM/yyyy"
              value={endDate}
              onChange={(date) => this.handleSetEndDate(date)}
              className={'date-picker'}
              size="small"
            />
            <Box flex={1} />

            <Button
              variant="outlined"
              // startIcon={<AddIcon />}
              onClick={() => {
                this.setState({showWithdrawDialog: true});
              }}
              size="small"
              color={'primary'}
            >
              Withdraw
            </Button>
          </Box>
        </MuiPickersUtilsProvider>

        <div className="orders-section">
          <KhulaSupplierTable
            headers={walletTableHeaders()}
            rows={walletTableRows(statement?.Statement || [])}
            defaultSortField={'formattedDate'}
            defaultSortIsAscending={false}
            filtersGroups={[]}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => this.refreshWallet(startDate, endDate)}
            onRowSelect={(row: any) => {}}
          />
          <Snackbar
            anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            open={showRefreshedSnackbar}
            onClose={() => this.setState({showRefreshedSnackbar: false})}
            autoHideDuration={3000}
            message="Wallet refreshed"
          />
          <WalletWithdrawDialog
            open={showWithdrawDialog}
            onConfirm={() => {
              this.setState({
                showWithdrawDialog: false,
                showWithdrawSuccessSnackbar: true,
              });
            }}
            onCancel={() => {
              this.setState({showWithdrawDialog: false});
            }}
          />
          <Snackbar
            anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            open={showWithdrawSuccessSnackbar}
            onClose={() => this.setState({showWithdrawSuccessSnackbar: false})}
            autoHideDuration={3000}
            message="Withdrawal succesful"
          />
        </div>
      </Box>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(Wallet);
