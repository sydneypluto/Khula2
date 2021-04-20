import React from 'react';
import {
  IFarmInputProduct,
  IFarmInputQuote,
  IFarmInputQuoteLineItem,
  IQuoteMessage,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {connect} from 'react-redux';
import {FarmInformation} from 'screens/Dashboard/utils/SidePanel/Panels/Orders/components/FarmInformation';
import {
  apiADDQUOTELINEITEM,
  apiDELETEQUOTELINEITEM,
  apiGETDEPOTQUOTE,
  apiGETINPUTPRODUCTS,
  apiGETQUOTEMESSAGES,
  apiSENDQUOTETEXTMESSAGE,
  apiSUBMITQUOTE,
  apiUPDATEQUOTELINEITEM,
} from 'constants/Api';
import {Loader} from 'components/index';
import {Paper, Snackbar} from '@material-ui/core';
import {QuoteProductInfo} from 'screens/Dashboard/utils/SidePanel/Panels/Quotes/components/QuoteProductInfo';
import {QuoteChat} from 'screens/Dashboard/utils/SidePanel/Panels/Quotes/components/QuoteChat';

type QuoteDetailProps = {
  user: ISupplierUserProfile;
  quote: IFarmInputQuote;
};

class QuoteDetail extends React.Component<QuoteDetailProps> {
  state: {
    quote?: IFarmInputQuote;
    isLoading: boolean;
    messages: IQuoteMessage[];
    allInputProducts: IFarmInputProduct[]; // todo store all input products in redux store to use across components
    isRefreshingMessages: boolean;
    lineItemsToUpdate: IFarmInputQuoteLineItem[];
    lineItemsToAdd: IFarmInputQuoteLineItem[];
    lineItemsToRemove: number[];
    isSubmittingQuote: boolean;
    showSubmittedQuoteSnackbar: boolean;
  } = {
    quote: undefined,
    isLoading: true,
    messages: [],
    allInputProducts: [],
    isRefreshingMessages: false,
    lineItemsToUpdate: [],
    lineItemsToAdd: [],
    lineItemsToRemove: [],
    isSubmittingQuote: false,
    showSubmittedQuoteSnackbar: false,
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      this.refreshQuote()
        .then(() =>
          Promise.all([
            apiGETQUOTEMESSAGES(this.props.quote.id),
            apiGETINPUTPRODUCTS(),
          ]),
        )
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

  refreshQuote(): Promise<void> {
    return apiGETDEPOTQUOTE(this.props.quote.id)
      .then((quote) => this.setState({quote}))
      .catch((failedToFetchQuote) => {
        console.error('Failed to fetch quote: ', failedToFetchQuote);
        alert('Error fetching quote. Please try again later');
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
    this.setState({isSubmittingQuote: true});
    return Promise.all(allPromises)
      .catch((failedToUpdateQuote) => {
        console.error(failedToUpdateQuote);
        throw failedToUpdateQuote;
      })
      .then(() => apiSUBMITQUOTE(quoteId))
      .catch((failedToSubmitQuote) => {
        console.error('Failed to submit quote: ', failedToSubmitQuote);
        throw failedToSubmitQuote;
      })
      .then(() => this.setState({showSubmittedQuoteSnackbar: true}))
      .then(() => this.refreshQuote())
      .catch((err) => {
        console.error('handleQuoteSubmit err: ', err);
        alert('Error submitting quote. Please try again later');
      })
      .then(() =>
        setTimeout(() => this.setState({isSubmittingQuote: false}), 500),
      );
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
    apiSENDQUOTETEXTMESSAGE(this.props.quote.id, text)
      .then((response) => {
        if (response) this.refreshMessages();
      })
      .catch((error) => {
        alert('Error sending quote message');
        console.error(error);
      });
  }

  render() {
    const quote = this.state.quote;
    const {
      isLoading,
      messages,
      allInputProducts,
      lineItemsToAdd,
      lineItemsToRemove,
      lineItemsToUpdate,
      isSubmittingQuote,
      showSubmittedQuoteSnackbar,
    } = this.state;

    return isLoading || !quote ? (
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
            isSubmittingQuote={isSubmittingQuote}
          />
        </Paper>
        <div className="order-detail-column">
          <FarmInformation document={quote} />
          <QuoteChat
            messages={messages}
            onMessageSend={(message) => this.handleMessageSend(message)}
          />
        </div>
        <Snackbar
          anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
          open={showSubmittedQuoteSnackbar}
          onClose={() => this.setState({showSubmittedQuoteSnackbar: false})}
          autoHideDuration={3000}
          message="Quote submitted"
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

export default connect(mapStateToProps)(QuoteDetail);
