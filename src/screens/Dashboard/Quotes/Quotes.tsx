import React from 'react';
import {
  IFarmInputInvoice,
  IFarmInputQuote,
  IRouteScreenProps,
} from 'constants/interfaces';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {apiGETDEPOTQUOTES} from 'constants/Api';
import Loader from 'components/Loader/Loader';
import {QuotesTable} from 'screens/Dashboard/Quotes/QuotesTable';

/**
 * Component displaying quotes screen
 */
export default class Quotes extends React.Component<IRouteScreenProps> {
  state: {
    isLoading: boolean;
    quotes: IFarmInputQuote[];
  } = {
    isLoading: true,
    quotes: [],
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGETDEPOTQUOTES()
        .then((quotes: IFarmInputQuote[]) => {
          this.setState({quotes, isLoading: false});
        })
        .catch((err) => {
          alert('Error loading depot quotes');
          console.error(err);
          this.setState({quotes: [], isLoading: false});
        });
    });
  }

  openOrderDetail(invoice: IFarmInputInvoice) {
    const type = {
      panelType: ESidePanelView.ORDER_DETAIL,
      data: invoice,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  render() {
    const {isLoading, quotes} = this.state;
    return (
      <div className="quotes-container page-container roboto">
        <div className="quotes-title">Quotes</div>
        {isLoading ? (
          <Loader />
        ) : quotes.length === 0 ? (
          <div className="quotes-section">No quotes</div>
        ) : (
          <div className="quotes-section">
            <QuotesTable
              quotes={quotes}
              onQuoteSelect={(quote) => null}
              onQuoteChat={(quote) => null}
            />
          </div>
        )}
      </div>
    );
  }
}
