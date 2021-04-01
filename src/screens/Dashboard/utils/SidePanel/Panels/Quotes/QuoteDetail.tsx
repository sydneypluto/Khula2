import React from 'react';
import {
  IFarmInputProduct,
  IFarmInputQuote,
  IFarmInputQuoteLineItem,
  IInputMessage,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {connect} from 'react-redux';
import OrderChat from 'screens/Dashboard/utils/SidePanel/Panels/Orders/components/OrderChat';
import {FarmInformation} from 'screens/Dashboard/utils/SidePanel/Panels/Orders/components/FarmInformation';
import {
  apiADDQUOTELINEITEM,
  apiDELETEQUOTELINEITEM,
  apiGETINPUTPRODUCTS,
  apiGETQUOTEMESSAGES,
  apiSENDTEXTORDERMESSAGE,
  apiUPDATEQUOTELINEITEM,
} from 'constants/Api';
import {Loader} from 'components/index';
import {Paper} from '@material-ui/core';
import {QuoteProductInfo} from 'screens/Dashboard/utils/SidePanel/Panels/Quotes/components/QuoteProductInfo';

type QuoteDetailProps = {
  user: ISupplierUserProfile;
  quote: IFarmInputQuote;
};

class QuoteDetail extends React.Component<QuoteDetailProps> {
  state: {
    isLoading: boolean;
    messages: IInputMessage[];
    allInputProducts: IFarmInputProduct[]; // todo store all input products in redux store to use across components
    isRefreshingMessages: boolean;
  } = {
    isLoading: true,
    messages: [],
    allInputProducts: [],
    isRefreshingMessages: false,
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      Promise.all([
        apiGETQUOTEMESSAGES(this.props.quote.id),
        apiGETINPUTPRODUCTS(),
      ])
        .then(([messages, allInputProducts]) => {
          this.setState({isLoading: false, messages, allInputProducts});
        })
        .catch((error) => {
          alert('Error loading quote details');
          console.error(error);
          this.setState({isLoading: false, messages: [], allInputProducts: []});
        });
    });
  }

  refreshMessages() {
    this.setState({isRefreshingMessages: true}, () => {
      apiGETQUOTEMESSAGES(this.props.quote.id)
        .then((messages) => {
          this.setState({isRefreshingMessages: false, messages});
        })
        .catch((error) => {
          alert('Error refreshing quote details');
          console.error(error);
          this.setState({isRefreshingMessages: false, messages: []});
        });
    });
  }

  handleProductUpdate(updatedLineItem: IFarmInputQuoteLineItem) {
    apiUPDATEQUOTELINEITEM(
      updatedLineItem.id,
      updatedLineItem.price,
      updatedLineItem.quantity,
    ).catch((error) => {
      alert('Error updating quote line item');
      console.error(error);
    });
  }

  handleProductAdd(updatedLineItem: IFarmInputQuoteLineItem) {
    apiADDQUOTELINEITEM(this.props.quote.id, updatedLineItem).catch((error) => {
      alert('Error adding quote line item');
      console.error(error);
    });
  }

  handleProductDelete(quoteLineId: number) {
    apiDELETEQUOTELINEITEM(quoteLineId)
      .then((response) => console.log('handleProductDelete response', response))
      .catch((error) => {
        alert('Error deleting quote line item');
        console.error(error);
      });
  }

  handleMessageSend(text: string) {
    // todo update to quote message send
    apiSENDTEXTORDERMESSAGE(this.props.quote.id, text)
      .then((response) => {
        if (response.success) this.refreshMessages();
        else throw new Error(response.message);
      })
      .catch((error) => {
        alert('Error sending quote message');
        console.error(error);
      });
  }

  render() {
    const quote = this.props.quote;
    const {isLoading, messages, allInputProducts} = this.state;

    return isLoading ? (
      <div className="p-8">
        <Loader />
      </div>
    ) : (
      <div className="order-detail-container roboto row">
        <Paper className="order-detail-column" style={{zIndex: 1}}>
          <div className="header">Quote</div>
          <div className="sub-header">{quote.quoteNumber}</div>
          <QuoteProductInfo
            quote={quote}
            allInputProducts={allInputProducts}
            onLineItemUpdate={(updatedLineItem) =>
              this.handleProductUpdate(updatedLineItem)
            }
            onLineItemAdd={(newLineItem) => this.handleProductAdd(newLineItem)}
            onLineItemRemove={(lineItemId) =>
              this.handleProductDelete(lineItemId)
            }
          />
        </Paper>
        <div className="order-detail-column">
          <FarmInformation document={quote} />
          <OrderChat
            messages={messages}
            onMessageSend={(message) => this.handleMessageSend(message)}
          />
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(QuoteDetail);
