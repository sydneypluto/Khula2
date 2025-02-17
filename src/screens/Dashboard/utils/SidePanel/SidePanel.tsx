import React, {useEffect, useState} from 'react';
import {reduxToggleSidePanel} from 'appredux/actions';
import {connect} from 'react-redux';
import {ESidePanelView} from 'constants/index';
import {
  IDepot,
  IFarmInputProduct,
  ISidePanel,
  ISupplierUserProfile,
} from 'constants/interfaces';
import Invoice from './Panels/Invoice/Invoice';
import RemoveTeamMember from 'screens/Dashboard/utils/SidePanel/Panels/Team/RemoveTeamMember';
import {AppBar, Box, IconButton, Toolbar, Typography} from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import AddQuote from 'screens/Dashboard/utils/SidePanel/Panels/Quotes/AddQuote';
import AddCustomer from 'screens/Dashboard/utils/SidePanel/Panels/Customers/AddCustomer';
import AddOrUpdateDepot from 'screens/Dashboard/utils/SidePanel/Panels/Depots/AddOrUpdateDepot';
import AddOrUpdateProduct from 'screens/Dashboard/utils/SidePanel/Panels/Products/AddOrUpdateProduct';
import AddOrUpdateTeamMember from 'screens/Dashboard/utils/SidePanel/Panels/Team/AddOrUpdateTeamMember';
import {ProductState} from 'appredux/reducers/reducer-products';
import PromoteProduct from 'screens/Dashboard/utils/SidePanel/Panels/Products/PromoteProduct';
import {DepotState} from 'appredux/reducers/reducer-depots';
import EditTeamMemberPermissions from 'screens/Dashboard/utils/SidePanel/Panels/Team/EditTeamMemberPermissions';
import AddOrUpdateInventory from 'screens/Dashboard/utils/SidePanel/Panels/Products/AddOrUpdateInventory';
import {PermissionsService} from 'services/PermissionsService';
import AddOrUpdateProgram from 'screens/Dashboard/utils/SidePanel/Panels/Programs/AddOrUpdateProgram';
import AddOrUpdateProgramLine from 'screens/Dashboard/utils/SidePanel/Panels/Programs/AddOrUpdateProgramLine';

type SidePanelProps = {
  children?: any;
  sidepanel?: ISidePanel;
  user: ISupplierUserProfile;
  productState: ProductState;
  depotState: DepotState;
};

export type InventorySidePanelData = {
  product: IFarmInputProduct;
  depotIds: string[];
};

const SidePanel = (props: SidePanelProps) => {
  const [opacityVisible, setOpacityVisible] = useState(false);
  const [sidepanel, setSidepanel] = useState<ISidePanel | undefined>(
    props.sidepanel,
  );

  const closePanel = () => reduxToggleSidePanel(false, null);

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
  const isWide = panelType === ESidePanelView.CREATE_QUOTE;

  const depots = new PermissionsService(props.user).getEditableDepots(
    props.depotState.depots,
  );

  function panelTitle() {
    switch (panelType) {
      case ESidePanelView.INVOICE:
        return 'Invoice';
      case ESidePanelView.ADD_TEAM_MEMBER:
        return 'Add Team Member';
      case ESidePanelView.EDIT_TEAM_MEMBER: {
        const teamMember = sidePanelData as ISupplierUserProfile;
        return `${teamMember.name} ${teamMember.surname}`;
      }
      case ESidePanelView.EDIT_TEAM_MEMBER_PERMISSIONS: {
        const teamMember = sidePanelData as ISupplierUserProfile;
        return `${teamMember.name} ${teamMember.surname} Permissions`;
      }
      case ESidePanelView.REMOVE_TEAM_MEMBER: {
        const teamMember = sidePanelData as ISupplierUserProfile;
        return `Remove ${teamMember.name} ${teamMember.surname}`;
      }
      case ESidePanelView.CREATE_QUOTE:
        return `Create Quote`;
      case ESidePanelView.ADD_CUSTOMER:
        return `Add Customer`;
      case ESidePanelView.ADD_DEPOT:
        return `Add Depot`;
      case ESidePanelView.EDIT_DEPOT: {
        const depot = sidePanelData as IDepot;
        return `${depot.name}`;
      }
      case ESidePanelView.ADD_PRODUCT:
        return `Add Product`;
      case ESidePanelView.EDIT_PRODUCT: {
        const product = sidePanelData as IFarmInputProduct;
        return `${product.name}`;
      }
      case ESidePanelView.COPY_PRODUCT:
        return `Add Product`;
      case ESidePanelView.PROMOTE_PRODUCT: {
        const product = sidePanelData as IFarmInputProduct;
        return `Promote ${product.name}`;
      }
      case ESidePanelView.EDIT_INVENTORY: {
        const productData = sidePanelData as InventorySidePanelData;
        return `${productData.product?.name}`;
      }
      case ESidePanelView.ADD_PROGRAM:
        return `Add Program`;
      case ESidePanelView.ADD_PROGRAM_LINE:
        return `Add Program Line`;
      case ESidePanelView.EDIT_PROGRAM_LINE:
        return 'Edit Program Line';
      case ESidePanelView.COPY_PROGRAM_LINE:
        return 'Add Program Line';
      default:
        return null;
    }
  }

  function panelContent() {
    switch (panelType) {
      case ESidePanelView.INVOICE:
        return <Invoice data={sidePanelData} />;
      case ESidePanelView.ADD_TEAM_MEMBER:
        return (
          <AddOrUpdateTeamMember
            loggedInUser={props.user}
            depots={props.depotState.depots}
          />
        );
      case ESidePanelView.EDIT_TEAM_MEMBER:
        return (
          <AddOrUpdateTeamMember
            loggedInUser={props.user}
            user={sidePanelData}
            depots={props.depotState.depots}
          />
        );
      case ESidePanelView.EDIT_TEAM_MEMBER_PERMISSIONS:
        return (
          <EditTeamMemberPermissions
            loggedInUser={props.user}
            supplierId={sidePanelData?.id}
          />
        );
      case ESidePanelView.REMOVE_TEAM_MEMBER:
        return <RemoveTeamMember teamMember={sidePanelData} />;
      case ESidePanelView.CREATE_QUOTE:
        return <AddQuote user={props.user} productState={props.productState} />;
      case ESidePanelView.ADD_CUSTOMER:
        return <AddCustomer />;
      case ESidePanelView.ADD_DEPOT:
        return <AddOrUpdateDepot user={props.user} />;
      case ESidePanelView.EDIT_DEPOT:
        return <AddOrUpdateDepot user={props.user} depot={sidePanelData} />;
      case ESidePanelView.ADD_PRODUCT:
        return (
          <AddOrUpdateProduct
            user={props.user}
            allDepots={depots}
            allProducts={props.productState.products}
          />
        );
      case ESidePanelView.EDIT_PRODUCT:
        return (
          <AddOrUpdateProduct
            user={props.user}
            allDepots={depots}
            allProducts={props.productState.products}
            product={sidePanelData}
          />
        );
      case ESidePanelView.COPY_PRODUCT:
        return (
          <AddOrUpdateProduct
            user={props.user}
            allDepots={depots}
            allProducts={props.productState.products}
            product={sidePanelData}
            isCopy
          />
        );
      case ESidePanelView.PROMOTE_PRODUCT:
        return (
          <PromoteProduct
            user={props.user}
            depots={depots}
            product={sidePanelData}
          />
        );
      case ESidePanelView.EDIT_INVENTORY: {
        const productData = sidePanelData as InventorySidePanelData;
        return (
          <AddOrUpdateInventory
            user={props.user}
            allDepots={depots}
            product={productData.product}
            depotIds={productData.depotIds}
          />
        );
      }
      case ESidePanelView.ADD_PROGRAM: {
        return <AddOrUpdateProgram user={props.user} program={sidePanelData} />;
      }
      case ESidePanelView.ADD_PROGRAM_LINE: {
        return (
          <AddOrUpdateProgramLine
            user={props.user}
            programLine={sidePanelData}
            allProducts={props.productState.products}
          />
        );
      }
      case ESidePanelView.EDIT_PROGRAM_LINE: {
        return (
          <AddOrUpdateProgramLine
            user={props.user}
            programLine={sidePanelData.data}
            index={sidePanelData.index}
            allProducts={props.productState.products}
          />
        );
      }
      case ESidePanelView.COPY_PROGRAM_LINE: {
        return (
          <AddOrUpdateProgramLine
            user={props.user}
            programLine={sidePanelData}
            allProducts={props.productState.products}
          />
        );
      }
      default:
        return null;
    }
  }

  return (
    <div className={`sidepanel-container ${isOpen && 'open'} `}>
      <div
        onClick={() => reduxToggleSidePanel(false)}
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
                <Typography variant="h6" noWrap>
                  {panelTitle()}
                </Typography>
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
    user: state.user,
    productState: state.products,
    depotState: state.depots,
  };
};
export default connect(mapStateToProps)(SidePanel);
