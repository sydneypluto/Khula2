import React from 'react';
import {IFarmInputInvoice, IRouteScreenProps} from 'constants/interfaces';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {apiGETDEPOTORDERS} from 'constants/Api';
import Loader from 'components/Loader/Loader';
import {QuotesTable} from 'screens/Dashboard/Quotes/QuotesTable';

/**
 * Component displaying quotes screen
 */
export default class Quotes extends React.Component<IRouteScreenProps> {
  state: {
    isLoading: boolean;
    invoices: IFarmInputInvoice[];
  } = {
    isLoading: true,
    invoices: [],
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGETDEPOTORDERS()
        .then((invoices: IFarmInputInvoice[]) => {
          this.setState({invoices, isLoading: false});
        })
        .catch((err) => {
          alert('Error loading depot quotes');
          console.error(err);
          this.setState({invoices: [], isLoading: false});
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
    const {isLoading, invoices} = this.state;
    return (
      <div className="quotes-container page-container roboto">
        <div className="quotes-title">Quotes</div>
        {isLoading ? (
          <Loader />
        ) : invoices.length === 0 ? (
          <div className="quotes-section">No quotes</div>
        ) : (
          <div className="quotes-section">
            <QuotesTable
              invoices={invoices}
              onInvoiceSelect={(invoice) => this.openOrderDetail(invoice)}
              onInvoiceChat={(invoice) => this.openOrderDetail(invoice)}
            />
          </div>
        )}
      </div>
    );
  }
}
