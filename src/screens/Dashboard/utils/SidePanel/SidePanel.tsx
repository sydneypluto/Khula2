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

  return (
    <div
      className={`sidepanel-container${
        sidepanel && sidepanel.open ? ' open' : ''
      }`}
    >
      <div
        onClick={() => raTOGGLESIDEPANEL(false)}
        className={`sidepanel-opacity${opacityVisible ? ' open' : ' closed'}`}
      />
      <div
        className={`sidepanel-content${
          sidepanel && sidepanel.open ? ' open' : ''
        }`}
      >
        <div className="close-ic" onClick={() => closePanel()}>
          <span className="icon icon-cross pointer" />
        </div>
        <div className="side-panel-view">
          {sidepanel?.panelInfo?.panelType === ESidePanelView.CART && <Cart />}
          {sidepanel?.panelInfo?.panelType === ESidePanelView.INVOICE && (
            <Invoice data={sidepanel?.panelInfo?.data} />
          )}
          {sidepanel?.panelInfo?.panelType ===
            ESidePanelView.ADD_TEAM_MEMBER && <AddTeamMember />}
          {sidepanel?.panelInfo?.panelType ===
            ESidePanelView.EDIT_TEAM_MEMBER && (
            <EditTeamMember teamMember={sidepanel?.panelInfo.data} />
          )}
          {sidepanel?.panelInfo?.panelType ===
            ESidePanelView.REMOVE_TEAM_MEMBER && (
            <RemoveTeamMember teamMember={sidepanel?.panelInfo.data} />
          )}
          {sidepanel?.panelInfo?.panelType === ESidePanelView.ORDER_DETAIL && (
            <OrderDetail invoice={sidepanel?.panelInfo.data} />
          )}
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
