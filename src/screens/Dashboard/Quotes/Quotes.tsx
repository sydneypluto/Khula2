import React from 'react';
import {
  IFarmInputQuote,
  IRouteScreenProps,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {apiGETDEPOTQUOTES} from 'constants/Api';
import {Box, Button, Snackbar, Typography} from '@material-ui/core';
import {Route} from 'react-router-dom';
import AddIcon from '@material-ui/icons/Add';
import NavigationService from 'services/NavigationService';
import {KhulaSupplierTable, Row} from 'components/Table/KhulaSupplierTable';
import {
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
export class Quotes extends React.Component<QuotesProps> {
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
    const type = {
      panelType: ESidePanelView.CREATE_QUOTE,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  render() {
    const {isLoading, quotes, isRefreshing, showRefreshedSnackbar} = this.state;

    const mapRowToQuote = (row: Row) =>
      // @ts-ignore
      quotes.find((quote) => quote.id == row.id);

    const isAdmin = this.props.user.canViewOrdersAcrossAllDepots;

    return (
      <div className="quotes-container page-container roboto">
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
              <KhulaSupplierTable
                headers={quoteTableHeaders(isAdmin)}
                rows={quoteTableRows(quotes, (quote) => {
                  NavigationService.navigate(`/quotes/${quote.id}`);
                })}
                filters={quoteTableFilters}
                isLoading={isLoading}
                isRefreshing={isRefreshing}
                onRefresh={() => this.refreshQuotes()}
                onRowSelect={(row) => {
                  const quote = mapRowToQuote(row);
                  if (!quote) return;
                  NavigationService.navigate(`/quotes/${quote.id}`);
                }}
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

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Quotes);
