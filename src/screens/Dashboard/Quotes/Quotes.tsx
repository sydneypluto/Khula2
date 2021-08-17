import React from 'react';
import {IFarmInputQuote, IRouteScreenProps} from 'constants/interfaces';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {apiGETDEPOTQUOTES} from 'constants/Api';
import {QuotesTable} from 'screens/Dashboard/Quotes/QuotesTable';
import {Box, Button, Snackbar, Typography} from '@material-ui/core';
import {Route} from 'react-router-dom';
import AddIcon from '@material-ui/icons/Add';
import NavigationService from 'constants/NavigationService';

/**
 * Component displaying quotes screen
 */
export default class Quotes extends React.Component<IRouteScreenProps> {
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

  openQuoteDetail(quote: IFarmInputQuote) {
    const type = {
      panelType: ESidePanelView.QUOTE_DETAIL,
      data: quote,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  openCreateQuote() {
    const type = {
      panelType: ESidePanelView.CREATE_QUOTE,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  render() {
    const {isLoading, quotes, isRefreshing, showRefreshedSnackbar} = this.state;
    return (
      <div className="quotes-container page-container roboto">
        <Typography variant="h5" className="page-title">
          Quotes
        </Typography>
        {!isLoading && quotes.length === 0 ? (
          <div className="quotes-section">No quotes</div>
        ) : (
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
                  isLoading={isLoading}
                  quotes={quotes}
                  onQuoteSelect={(quote) =>
                    NavigationService.navigate(`/quotes/${quote.id}`)
                  }
                  onQuoteChat={(quote) =>
                    NavigationService.navigate(`/quotes/${quote.id}`)
                  }
                  onRefresh={() => this.refreshQuotes()}
                  isRefreshing={isRefreshing}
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
        )}
      </div>
    );
  }
}
