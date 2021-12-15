import React from 'react';
import {apiGETACTIVEDEPOTS} from 'constants/Api';
import {connect} from 'react-redux';
import {IDepot, ISupplierUserProfile} from 'constants/interfaces';
import AddIcon from '@material-ui/icons/Add';
import {
  Box,
  Button,
  IconButton,
  Snackbar,
  Tooltip,
  Typography,
} from '@material-ui/core';
import {_ToTitleCase, ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogContentText from '@material-ui/core/DialogContentText';
import DialogTitle from '@material-ui/core/DialogTitle';
import {NavigationService} from 'services/index';
import {
  HeaderConfig,
  Row,
  KhulaSupplierTable,
} from 'components/Table/KhulaSupplierTable';
import EditIcon from '@material-ui/icons/Edit';
import DeleteOutlineIcon from '@material-ui/icons/DeleteOutline';

type TeamProps = {
  user: ISupplierUserProfile;
};

const depotTableHeaders: HeaderConfig[] = [
  {
    field: 'id',
    title: 'Depot',
    isSortable: true,
    isSearchable: false,
    isRightAligned: true,
  },
  {
    field: 'name',
    title: 'Name',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'contact',
    title: 'Contact Name',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
  },
  {
    field: 'phone',
    title: 'Contact Phone',
    isSortable: false,
    isSearchable: false,
    isRightAligned: false,
  },
  {
    field: 'formattedAddress',
    title: 'Address',
    isSortable: true,
    isSearchable: true,
    isRightAligned: false,
    maxWidth: 200,
  },
  {
    field: 'actions',
    title: '',
    isSortable: false,
    isSearchable: false,
    isRightAligned: true,
  },
];

const depotTableRows = (
  depots: IDepot[],
  onEdit: (depot: IDepot) => any,
  onRemove: (depot: IDepot) => any,
) =>
  depots.map((depot) => ({
    ...depot,
    formattedAddress: formattedDepotAddress(depot),
    formattedLatLong: `${depot.latitude}, ${depot.longitude}`,
    actions: (
      <DepotRowIcons
        onEdit={() => onEdit(depot)}
        onRemove={() => onRemove(depot)}
      />
    ),
  }));

const formattedDepotAddress = (depot: IDepot) => {
  return [
    depot.address1,
    depot.address2,
    depot.address3,
    depot.address4,
    depot.address5,
  ]
    .filter((line) => !!line)
    .map((line) => _ToTitleCase(line))
    .join(', ');
};

/**
 * Component used to display depots
 */
export class Depots extends React.Component<TeamProps> {
  state: {
    isLoading: boolean;
    depots: IDepot[];
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
    depotToRemove?: IDepot;
  } = {
    isLoading: true,
    depots: [],
    isRefreshing: false,
    showRefreshedSnackbar: false,
    depotToRemove: undefined,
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
    const type = {
      panelType: ESidePanelView.EDIT_DEPOT,
      data: depot,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  removeDepot(depot: IDepot) {
    this.setState({depotToRemove: depot});
  }

  confirmRemoveDepot(depot: IDepot) {
    new Promise((resolve) => setTimeout(resolve, 1000))
      .then(() => console.log('mock removed depot', depot))
      .then(() => {
        NavigationService.navigate('/');
        setTimeout(() => NavigationService.navigate('depots'), 50);
      })
      .catch((err) => {
        alert('Unable to remove depot at the moment. Please try again later.');
        console.error(err);
      })
      .finally(() => this.setState({depotToRemove: undefined}));
  }

  render() {
    const {
      depots,
      isLoading,
      isRefreshing,
      showRefreshedSnackbar,
      depotToRemove,
    } = this.state;

    const mapRowToDepot = (row: Row) =>
      // @ts-ignore
      depots.find((depot) => depot.id == row.id);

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
          <KhulaSupplierTable
            headers={depotTableHeaders}
            rows={depotTableRows(
              depots,
              (depot) => this.editDepot(depot),
              (depot) => this.removeDepot(depot),
            )}
            defaultSortField={'id'}
            filters={[
              {field: 'id', value: 10, title: 'Depot 10'},
              {field: 'id', value: 99, title: 'Depot 99'},
            ]}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onRefresh={() => this.refreshDepots()}
            onRowSelect={(row: any) => {
              const depot = mapRowToDepot(row);
              if (!depot) return;
              this.editDepot(depot);
            }}
          />
          <Snackbar
            anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            open={showRefreshedSnackbar}
            onClose={() => this.setState({showRefreshedSnackbar: false})}
            autoHideDuration={3000}
            message="Depots refreshed"
          />
          <RemoveDepotDialog
            open={!!depotToRemove}
            depot={depotToRemove}
            onConfirm={() => this.confirmRemoveDepot(depotToRemove!)}
            onCancel={() => this.setState({depotToRemove: undefined})}
          />
        </div>
      </div>
    );
  }
}

function DepotRowIcons(props: {onEdit: () => any; onRemove: () => any}) {
  return (
    <Box display="flex" flexDirection="row">
      <Tooltip title="Edit depot" aria-label="edit depot">
        <IconButton aria-label="edit depot" size="small" onClick={props.onEdit}>
          <EditIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Remove depot" aria-label="remove depot">
        <IconButton
          aria-label="remove depot"
          size="small"
          onClick={props.onRemove}
          style={{color: 'red', marginLeft: 10}}
        >
          <DeleteOutlineIcon fontSize="inherit" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

function RemoveDepotDialog(props: {
  open: boolean;
  depot?: IDepot;
  onConfirm: () => any;
  onCancel: () => any;
}) {
  return (
    <Dialog open={props.open} onClose={props.onCancel}>
      <DialogTitle>Confirm Remove Depot</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Are you sure you want to remove {props.depot?.name} depot? You will
          not be able to undo.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={props.onCancel}>Cancel</Button>
        <Button onClick={props.onConfirm} className="warning-button" autoFocus>
          Remove
        </Button>
      </DialogActions>
    </Dialog>
  );
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

export default connect(mapStateToProps)(Depots);
