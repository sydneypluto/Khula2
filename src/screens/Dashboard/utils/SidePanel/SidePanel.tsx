import React, {useState, useEffect} from 'react';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {connect} from 'react-redux';
import {ESidePanelView} from 'constants/index';
import Cart from './Panels/Cart/Cart';
import {
  IDepot,
  IFarmInputInvoice,
  IFarmInputQuote,
  ISidePanel,
  ISupplierUserProfile,
} from 'constants/interfaces';
import Invoice from './Panels/Invoice/Invoice';
import AddTeamMember from 'screens/Dashboard/utils/SidePanel/Panels/Team/AddTeamMember';
import EditTeamMember from 'screens/Dashboard/utils/SidePanel/Panels/Team/EditTeamMember';
import RemoveTeamMember from 'screens/Dashboard/utils/SidePanel/Panels/Team/RemoveTeamMember';
import OrderDetail from 'screens/Dashboard/utils/SidePanel/Panels/Orders/OrderDetail';
import QuoteDetail from 'screens/Dashboard/utils/SidePanel/Panels/Quotes/QuoteDetail';
import {AppBar, Box, IconButton, Toolbar, Typography} from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import AddQuote from 'screens/Dashboard/utils/SidePanel/Panels/Quotes/AddQuote';
import AddCustomer from 'screens/Dashboard/utils/SidePanel/Panels/Customers/AddCustomer';
import AddOrUpdateDepot from 'screens/Dashboard/utils/SidePanel/Panels/Depots/AddOrUpdateDepot';
type SidePanelProps = {
  children?: any;
  sidepanel?: ISidePanel;
};

const SidePanel = (props: SidePanelProps) => {
  const [opacityVisible, setOpacityVisible] = useState(false);
  const [sidepanel, setSidepanel] = useState<ISidePanel | undefined>(
    props.sidepanel,
  );

  const closePanel = () => raTOGGLESIDEPANEL(false, null);

  useEffect(() => {
    setSidepanel(props.sidepanel);
    if (
      props.sidepanel &&
      props.sidepanel.open &&
      !props.sidepanel.withoutOverlay
    ) {
      setTimeout(() => setOpacityVisible(true), 300);
    } else {
      setOpacityVisible(false);
    }
  }, [props.sidepanel]);

  const isOpen = sidepanel && sidepanel.open;
  const sidePanelData = sidepanel?.panelInfo?.data;
  const panelType = sidepanel?.panelInfo?.panelType;
  const isWide =
    panelType === ESidePanelView.ORDER_DETAIL ||
    panelType === ESidePanelView.QUOTE_DETAIL ||
    panelType === ESidePanelView.CREATE_QUOTE;

  function panelTitle() {
    switch (panelType) {
      case ESidePanelView.CART:
        return 'Cart';
      case ESidePanelView.INVOICE:
        return 'Invoice';
      case ESidePanelView.ADD_TEAM_MEMBER:
        return 'Add Team Member';
      case ESidePanelView.EDIT_TEAM_MEMBER: {
        const teamMember = sidePanelData as ISupplierUserProfile;
        return `Edit ${teamMember.name} ${teamMember.surname}`;
      }
      case ESidePanelView.REMOVE_TEAM_MEMBER: {
        const teamMember = sidePanelData as ISupplierUserProfile;
        return `Remove ${teamMember.name} ${teamMember.surname}`;
      }
      case ESidePanelView.ORDER_DETAIL: {
        const invoice = sidePanelData as IFarmInputInvoice;
        return `Invoice ${invoice.invoiceNumber}`;
      }
      case ESidePanelView.QUOTE_DETAIL: {
        const quote = sidePanelData as IFarmInputQuote;
        return `Quote ${quote.quoteNumber}`;
      }
      case ESidePanelView.CREATE_QUOTE:
        return `Create Quote`;
      case ESidePanelView.ADD_CUSTOMER:
        return `Add Customer`;
      case ESidePanelView.ADD_DEPOT:
        return `Add Depot`;
      case ESidePanelView.EDIT_DEPOT: {
        const depot = sidePanelData as IDepot;
        return `Update Depot: ${depot.name}`;
      }
      default:
        return null;
    }
  }

  function panelContent() {
    switch (panelType) {
      case ESidePanelView.CART:
        return <Cart />;
      case ESidePanelView.INVOICE:
        return <Invoice data={sidePanelData} />;
      case ESidePanelView.ADD_TEAM_MEMBER:
        return <AddTeamMember />;
      case ESidePanelView.EDIT_TEAM_MEMBER:
        return <EditTeamMember teamMember={sidePanelData} />;
      case ESidePanelView.REMOVE_TEAM_MEMBER:
        return <RemoveTeamMember teamMember={sidePanelData} />;
      case ESidePanelView.ORDER_DETAIL:
        return <OrderDetail invoice={sidePanelData} />;
      case ESidePanelView.QUOTE_DETAIL:
        return <QuoteDetail quote={sidePanelData} />;
      case ESidePanelView.CREATE_QUOTE:
        return <AddQuote />;
      case ESidePanelView.ADD_CUSTOMER:
        return <AddCustomer />;
      case ESidePanelView.ADD_DEPOT:
        return <AddOrUpdateDepot />;
      case ESidePanelView.EDIT_DEPOT:
        return <AddOrUpdateDepot depot={sidePanelData} />;
      default:
        return null;
    }
  }

  return (
    <div className={`sidepanel-container ${isOpen && 'open'} `}>
      <div
        onClick={() => raTOGGLESIDEPANEL(false)}
        className={`sidepanel-opacity ${opacityVisible ? 'open' : 'closed'}`}
      />
      <div
        className={`sidepanel-content ${isOpen && 'open'} ${isWide && 'wide'}`}
      >
        <div className="side-panel-view">
          <AppBar
            className="sidepanel-title-bar"
            elevation={0}
            variant="outlined"
          >
            <Toolbar>
              <IconButton
                edge="start"
                color="inherit"
                onClick={() => closePanel()}
                aria-label="close"
              >
                <CloseIcon />
              </IconButton>
              <Box className="title">
                <Typography variant="h6">{panelTitle()}</Typography>
              </Box>
            </Toolbar>
          </AppBar>
          {panelContent()}
        </div>
      </div>
    </div>
  );
};

const mapStateToProps = (state: any) => {
  return {
    sidepanel: state.sidepanel,
  };
};
export default connect(mapStateToProps)(SidePanel);
