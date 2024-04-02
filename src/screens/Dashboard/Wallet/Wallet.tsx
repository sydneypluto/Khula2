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
import {apiCreateWallet, apiGetWalletStatement} from 'constants/Api';
import NavigationService from 'services/NavigationService';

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

  userCompanyDoesNotHaveBankInfo() {
    const company = this.props.user.company;
    return !(
      company?.bankId &&
      company.bankAccountNumber &&
      company.bankAccountTypeId &&
      company.bankBranchCode
    );
  }

  componentDidMount() {
    if (this.userCompanyDoesNotHaveBankInfo()) return;
    const {startDate, endDate} = this.state;
    this.setState({isLoading: true}, () => {
      Promise.resolve()
        .then(async () => {
          const hasWallet = this.props.user.company?.gpayEntityId;
          if (!hasWallet) {
            const createdWallet = await apiCreateWallet();
            if (!createdWallet.success) throw new Error(createdWallet.message);
          }
        })
        .then(() => this.getStatement(startDate, endDate))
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
    if (this.userCompanyDoesNotHaveBankInfo()) return;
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
    return apiGetWalletStatement(
      this.props.user,
      startDate.toDate(),
      endDate.toDate(),
    );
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

    if (this.userCompanyDoesNotHaveBankInfo())
      return <WalletOnboarding hideTitle={this.props.hideTitle} />;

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
            user={this.props.user}
            maxWithdrawalAmount={statement?.AvailableBalance || 0}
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

function WalletOnboarding(props: {hideTitle?: boolean}) {
  return (
    <Box className="table-screen wallet-container">
      {!props.hideTitle && (
        <Typography variant="h5" className="page-title">
          Wallet
        </Typography>
      )}
      <Box className="onboarding-container">
        <Typography variant="body2">
          Update your company bank details to start using wallet
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => NavigationService.navigate(`/company`)}
        >
          Update
        </Button>
      </Box>
    </Box>
  );
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(Wallet);
