import React, {useState, useEffect} from 'react';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {connect} from 'react-redux';
import {ESidePanelView} from 'constants/index';
import Cart from './Panels/Cart/Cart';
import {ISidePanel} from 'constants/interfaces';
import Invoice from './Panels/Invoice/Invoice';
import AddTeamMember from 'screens/Dashboard/utils/SidePanel/Panels/Team/AddTeamMember';
import EditTeamMember from 'screens/Dashboard/utils/SidePanel/Panels/Team/EditTeamMember';
import RemoveTeamMember from 'screens/Dashboard/utils/SidePanel/Panels/Team/RemoveTeamMember';
import OrderDetail from 'screens/Dashboard/utils/SidePanel/Panels/Orders/OrderDetail';
import QuoteDetail from 'screens/Dashboard/utils/SidePanel/Panels/Quotes/QuoteDetail';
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
    panelType === ESidePanelView.QUOTE_DETAIL;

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
        <div className="close-ic" onClick={() => closePanel()}>
          <span className="icon icon-cross pointer" />
        </div>
        <div className="side-panel-view">{panelContent()}</div>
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
