import React from 'react';
import {IFarmInputInvoice, IRouteScreenProps} from 'constants/interfaces';
import {OrdersTable} from 'screens/Dashboard/Orders/OrdersTable';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {apiGETDEPOTORDERS} from 'constants/Api';
import Loader from 'components/Loader/Loader';

/**
 * Component displaying orders screen
 */
export default class Orders extends React.Component<IRouteScreenProps> {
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
          alert('Error loading depot orders');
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
      <div className="orders-container page-container roboto">
        <div className="orders-title">Orders</div>
        {isLoading ? (
          <Loader />
        ) : invoices.length === 0 ? (
          <div className="orders-section">No orders</div>
        ) : (
          <div className="orders-section">
            <OrdersTable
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
