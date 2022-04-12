import React, {useEffect, useState} from 'react';
import {
  IFarmInputQuote,
  IRouteScreenProps,
  ISupplierUserProfile,
  QuotationStatus,
} from 'constants/interfaces';
import {apiGETDEPOTQUOTES} from 'constants/Api';
import {Box, Button, Snackbar, Typography} from '@material-ui/core';
import {Route, useLocation} from 'react-router-dom';
import AddIcon from '@material-ui/icons/Add';
import NavigationService from 'services/NavigationService';
import {
  ActiveFilterState,
  KhulaSupplierTable,
  Row,
} from 'components/Table/KhulaSupplierTable';
import {
  getDefaultStateFilter,
  quoteTableFilters,
  quoteTableHeaders,
  quoteTableRows,
} from 'screens/Dashboard/Quotes/QuoteTableSetup';
import {connect} from 'react-redux';

type QuotesProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

/**
 * Component displaying quotes screen
 */
class Quotes extends React.Component<QuotesProps> {
  state: {
    isLoading: boolean;
    quotes: IFarmInputQuote[];
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
  } = {
    isLoading: true,
    quotes: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGETDEPOTQUOTES(10)
        .then((quotes: IFarmInputQuote[]) => {
          this.setState({quotes, isLoading: false});
          this.refreshQuotes();
        })
        .catch((err) => {
          alert('Error loading depot quotes');
          console.error(err);
          this.setState({quotes: [], isLoading: false});
        });
    });
  }

  refreshQuotes() {
    this.setState({isRefreshing: true}, () => {
      apiGETDEPOTQUOTES()
        .then((quotes: IFarmInputQuote[]) => {
          this.setState({
            quotes,
            isRefreshing: false,
            showRefreshedSnackbar: true,
          });
        })
        .catch((err) => {
          alert('Error refreshing depot quotes');
          console.error(err);
          this.setState({quotes: [], isRefreshing: false});
        });
    });
  }

  openCreateQuote() {
    NavigationService.navigate('create-quote');
  }

  render() {
    const {isLoading, quotes, isRefreshing, showRefreshedSnackbar} = this.state;

    const isAdmin = this.props.user.isAdmin;

    return (
      <div className="table-screen quotes-container">
        <Typography variant="h5" className="page-title">
          Quotes
        </Typography>
        <Route
          render={({history}) => (
            <div className="quotes-section">
              <Box className="actions-row">
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => this.openCreateQuote()}
                  size="small"
                  className="teams-btn"
                  color={'primary'}
                >
                  Create Quote
                </Button>
              </Box>
              <QuotesTable
                isAdmin={isAdmin}
                quotes={quotes}
                isLoading={isLoading}
                isRefreshing={isRefreshing}
                onRefresh={() => this.refreshQuotes()}
              />
              <Snackbar
                anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
                open={showRefreshedSnackbar}
                onClose={() => this.setState({showRefreshedSnackbar: false})}
                autoHideDuration={3000}
                message="Quotes refreshed"
              />
            </div>
          )}
        />
      </div>
    );
  }
}

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

function QuotesTable(props: {
  isAdmin: boolean;
  quotes: IFarmInputQuote[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: VoidFunction;
}) {
  const {quotes, isAdmin, isLoading, isRefreshing, onRefresh} = props;

  const query = useQuery();
  const [defaultActiveFilters, setDefaultActiveFilters] = useState<
    ActiveFilterState[]
  >([]);

  useEffect(() => {
    const activeFilters = [];
    const state = query.get('state');

    if (state) {
      activeFilters.push(getDefaultStateFilter(state as QuotationStatus));
    }

    setDefaultActiveFilters(activeFilters);
  }, [query?.get('state')]);

  const mapRowToQuote = (row: Row) =>
    // @ts-ignore
    quotes.find((quote) => quote.id == row.id);

  return (
    <KhulaSupplierTable
      headers={quoteTableHeaders(isAdmin)}
      rows={quoteTableRows(quotes, (quote) => {
        NavigationService.navigate(`/quotes/${quote.id}`);
      })}
      filtersGroups={quoteTableFilters}
      defaultActiveFilters={defaultActiveFilters}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      onRefresh={onRefresh}
      onRowSelect={(row) => {
        const quote = mapRowToQuote(row);
        if (!quote) return;
        NavigationService.navigate(`/quotes/${quote.id}`);
      }}
    />
  );
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Quotes);
