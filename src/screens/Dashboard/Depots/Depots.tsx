import React from 'react';
import {apiGETACTIVEDEPOTS} from 'constants/Api';
import {connect} from 'react-redux';
import {IDepot, ISupplierUserProfile} from 'constants/interfaces';
import AddIcon from '@material-ui/icons/Add';
import {Box, Button, Snackbar, Typography} from '@material-ui/core';
import {DepotsTable} from 'screens/Dashboard/Depots/DepotsTable';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';

type TeamProps = {
  user: ISupplierUserProfile;
};

/**
 * Component used to display team members
 */
export class Depots extends React.Component<TeamProps> {
  state: {
    isLoading: boolean;
    depots: IDepot[];
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
  } = {
    isLoading: true,
    depots: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
  };

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGETACTIVEDEPOTS()
        .then((depots: IDepot[]) => {
          this.setState({depots, isLoading: false});
        })
        .catch((err) => {
          alert('Error loading depots. Please try again later');
          console.error(err);
          this.setState({depots: [], isLoading: false});
        });
    });
  }

  refreshDepots() {
    this.setState({isRefreshing: true}, () => {
      apiGETACTIVEDEPOTS()
        .then((depots: IDepot[]) => {
          this.setState({
            depots,
            isRefreshing: false,
            showRefreshedSnackbar: true,
          });
        })
        .catch((err) => {
          alert('Error refreshing depots. Please try again later');
          console.error(err);
          this.setState({depots: [], isRefreshing: false});
        });
    });
  }

  addDepot() {
    const type = {
      panelType: ESidePanelView.ADD_DEPOT,
      data: {},
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  editDepot(depot: IDepot) {
    // const type = {
    //   panelType: ESidePanelView.EDIT_TEAM_MEMBER,
    //   data: depot,
    // };
    // raTOGGLESIDEPANEL(true, type, false);
  }

  removeDepot(depot: IDepot) {
    // const type = {
    //   panelType: ESidePanelView.REMOVE_TEAM_MEMBER,
    //   data: depot,
    // };
    // raTOGGLESIDEPANEL(true, type, false);
  }

  render() {
    const {depots, isLoading, isRefreshing, showRefreshedSnackbar} = this.state;

    return (
      <div className="orders-container page-container roboto">
        <Typography variant="h5" className="page-title">
          Depots
        </Typography>
        <Box className="actions-row">
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => this.addDepot()}
            size="small"
            color={'primary'}
          >
            Add Depot
          </Button>
        </Box>
        <div className="orders-section">
          <DepotsTable
            isLoading={isLoading}
            depots={depots}
            onDepotSelect={(depot) => this.editDepot(depot)}
            onDepotRemove={(depot) => this.removeDepot(depot)}
            onRefresh={() => this.refreshDepots()}
            isRefreshing={isRefreshing}
          />
          <Snackbar
            anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            open={showRefreshedSnackbar}
            onClose={() => this.setState({showRefreshedSnackbar: false})}
            autoHideDuration={3000}
            message="Depots refreshed"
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

export default connect(mapStateToProps)(Depots);
