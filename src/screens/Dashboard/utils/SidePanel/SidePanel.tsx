import React from 'react'
import { raTOGGLE_SIDEPANEL } from 'appredux/actions'
import { connect } from 'react-redux'
import { SIDE_PANEL_VIEW } from 'constants/index'
import Cart from './Panels/Cart/Cart';
import { ISidePanel } from 'constants/interfaces';
import Invoice from './Panels/Invoice/Invoice';
import AddTeamMember from "screens/Dashboard/utils/SidePanel/Panels/Team/AddTeamMember";
import EditTeamMember from "screens/Dashboard/utils/SidePanel/Panels/Team/EditTeamMember";
import RemoveTeamMember from "screens/Dashboard/utils/SidePanel/Panels/Team/RemoveTeamMember";
import OrderDetails from "screens/Dashboard/utils/SidePanel/Panels/Orders/OrderDetails";
import OrderChat from "screens/Dashboard/utils/SidePanel/Panels/Orders/OrderChat";

type SidePanelProps = {
    children?: any
    sidepanel?: ISidePanel
}

class SidePanel extends React.Component<SidePanelProps>{
    state: {
        opacityVisible: boolean
    } = {
        opacityVisible: false
    }

    closePanel(e: any) {
        raTOGGLE_SIDEPANEL(false)
    }

    UNSAFE_componentWillReceiveProps(nextProps: any) {
        if(nextProps.sidepanel.open && !nextProps.sidepanel.withoutOverlay){
            setTimeout(()=>this.setState({opacityVisible:true}),300)
        }else{
            this.setState({ opacityVisible:false })
        }
    }

    render() {
        const { sidepanel } = this.props
        const { opacityVisible } = this.state
        return (
            <div className={`sidepanel-container${sidepanel && sidepanel.open?" open":""}`}>
                <div onClick={()=>raTOGGLE_SIDEPANEL(false)} className={`sidepanel-opacity${opacityVisible?" open":" closed"}`}/>
                <div className={`sidepanel-content${sidepanel && sidepanel.open?" open":""}`}>
                    <div className="close-ic" onClick={(e) => this.closePanel(e)} >
                        <span className="icon icon-cross pointer" />
                    </div>
                    <div className="side-panel-view">
                        { sidepanel?.panelInfo?.panelType===SIDE_PANEL_VIEW.CART && <Cart/> }
                        { sidepanel?.panelInfo?.panelType===SIDE_PANEL_VIEW.INVOICE && <Invoice data={sidepanel.panelInfo?.data}/> }
                        { sidepanel?.panelInfo?.panelType===SIDE_PANEL_VIEW.ADD_TEAM_MEMBER && <AddTeamMember/>}
                        { sidepanel?.panelInfo?.panelType===SIDE_PANEL_VIEW.EDIT_TEAM_MEMBER && <EditTeamMember teamMember={sidepanel.panelInfo.data}/>}
                        { sidepanel?.panelInfo?.panelType===SIDE_PANEL_VIEW.REMOVE_TEAM_MEMBER && <RemoveTeamMember teamMember={sidepanel.panelInfo.data}/>}
                        { sidepanel?.panelInfo?.panelType===SIDE_PANEL_VIEW.ORDER_DETAILS && <OrderDetails invoice={sidepanel.panelInfo.data}/>}
                        { sidepanel?.panelInfo?.panelType===SIDE_PANEL_VIEW.ORDER_CHAT && <OrderChat invoice={sidepanel.panelInfo.data}/>}
                    </div>
                </div>
            </div>
        )
    }
}

function mapStateToProps(state: any) {
    return ({
      sidepanel: state.sidepanel,
    });
  }
  export default connect(mapStateToProps)(SidePanel)