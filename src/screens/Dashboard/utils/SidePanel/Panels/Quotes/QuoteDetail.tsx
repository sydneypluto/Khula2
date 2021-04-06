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
  apiSUBMITQUOTE,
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
    lineItemsToUpdate: IFarmInputQuoteLineItem[];
    lineItemsToAdd: IFarmInputQuoteLineItem[];
    lineItemsToRemove: number[];
  } = {
    isLoading: true,
    messages: [],
    allInputProducts: [],
    isRefreshingMessages: false,
    lineItemsToUpdate: [],
    lineItemsToAdd: [],
    lineItemsToRemove: [],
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

  handleQuoteSubmit() {
    const quoteId = this.props.quote.id;
    const {lineItemsToAdd, lineItemsToUpdate, lineItemsToRemove} = this.state;
    const addPromises = lineItemsToAdd.map((lineItemToAdd) =>
      this.handleAddLineItem(lineItemToAdd),
    );
    const updatePromises = lineItemsToUpdate.map((lineItemToUpdate) =>
      this.handleUpdateLineItem(lineItemToUpdate),
    );
    const removePromises = lineItemsToRemove.map((lineItemToRemove) =>
      this.handleRemoveLineItem(lineItemToRemove),
    );
    const allPromises: Promise<any>[] = [
      ...addPromises,
      ...updatePromises,
      ...removePromises,
    ];
    return Promise.all(allPromises)
      .catch(() =>
        alert('Error updating quote details. Please try again later'),
      )
      .then(() => apiSUBMITQUOTE(quoteId))
      .catch((failedToSubmitQuote) => {
        console.error('Failed to submit quote: ', failedToSubmitQuote);
        alert('Error submitting quote. Please try again later');
      });
  }

  handleAddLineItem(lineItemToAdd: IFarmInputQuoteLineItem): Promise<boolean> {
    return apiADDQUOTELINEITEM(this.props.quote.id, lineItemToAdd)
      .then(() => true)
      .catch((failedToAddLineItem) => {
        console.error(
          'Failed to add line item',
          {lineItemToAdd},
          failedToAddLineItem,
        );
        throw failedToAddLineItem;
      });
  }

  handleUpdateLineItem(
    lineItemToUpdate: IFarmInputQuoteLineItem,
  ): Promise<boolean> {
    return apiUPDATEQUOTELINEITEM(lineItemToUpdate)
      .then(() => true)
      .catch((failedToUpdateLineItem) => {
        console.error(
          'Failed to update line item',
          {lineItemToUpdate},
          failedToUpdateLineItem,
        );
        throw failedToUpdateLineItem;
      });
  }

  handleRemoveLineItem(lineItemToRemove: number): Promise<boolean> {
    return apiDELETEQUOTELINEITEM(lineItemToRemove)
      .then(() => true)
      .catch((failedToRemoveLineItem) => {
        console.error(
          'Failed to remove line item: ',
          lineItemToRemove,
          failedToRemoveLineItem,
        );
        throw failedToRemoveLineItem;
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
    const {
      isLoading,
      messages,
      allInputProducts,
      lineItemsToAdd,
      lineItemsToRemove,
      lineItemsToUpdate,
    } = this.state;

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
            onLineItemAdd={(newLineItem) => {
              this.setState({lineItemsToAdd: [...lineItemsToAdd, newLineItem]});
            }}
            onLineItemUpdate={(updatedLineItem) => {
              this.setState({
                lineItemsToUpdate: [...lineItemsToUpdate, updatedLineItem],
              });
            }}
            onLineItemRemove={(lineItemId) => {
              this.setState({
                lineItemsToRemove: [...lineItemsToRemove, lineItemId],
              });
            }}
            onSubmitQuote={() => this.handleQuoteSubmit()}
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
