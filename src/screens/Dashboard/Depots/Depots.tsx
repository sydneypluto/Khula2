import React from 'react';
import {_ToTitleCase} from 'constants/index';
import {apiGETACTIVEDEPOTS} from 'constants/Api';
import {connect} from 'react-redux';
import {IDepot, ISupplierUserProfile} from 'constants/interfaces';
import AddIcon from '@material-ui/icons/Add';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
} from '@material-ui/core';
import Paper from '@material-ui/core/Paper';
import Table from '@material-ui/core/Table';
import TableRow from '@material-ui/core/TableRow';
import TableCell from '@material-ui/core/TableCell';
import TableBody from '@material-ui/core/TableBody';
import TableContainer from '@material-ui/core/TableContainer';
import EditIcon from '@material-ui/icons/Edit';
import DeleteOutlineIcon from '@material-ui/icons/DeleteOutline';
import TableHead from '@material-ui/core/TableHead';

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
  } = {
    isLoading: true,
    depots: [],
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

  addDepot() {
    // const type = {
    //   panelType: ESidePanelView.ADD_TEAM_MEMBER,
    //   data: {},
    // };
    // raTOGGLESIDEPANEL(true, type, false);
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

  depotAddress(depot: IDepot) {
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
  }

  render() {
    const {depots, isLoading} = this.state;

    return (
      <div className="depots-container page-container roboto">
        <Typography variant="h5" className="page-title">
          Depots
        </Typography>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={() => this.addDepot()}
          size="small"
          className="depots-btn"
          color={'primary'}
        >
          Add Depot
        </Button>
        {isLoading ? (
          <Box display="flex" justifyContent="center">
            <CircularProgress color={'primary'} size={20} thickness={6} />
          </Box>
        ) : depots.length === 0 ? (
          <div className="depots-section">
            <div className="p-8 my-8">No depots</div>
          </div>
        ) : (
          <TableContainer
            component={(props) => (
              <Paper {...props} variant="outlined" square={false} />
            )}
          >
            <Table className="depots-table" aria-label="depots table">
              <TableHead>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>{/* buttons */}</TableCell>
              </TableHead>
              <TableBody>
                {depots.map((depot, index) => (
                  <TableRow className="depot-row" key={depot.id}>
                    <TableCell
                      className="profile-col"
                      onClick={() => this.editDepot(depot)}
                    >
                      {depot.id}
                    </TableCell>
                    <TableCell onClick={() => this.editDepot(depot)}>
                      {depot.name}
                    </TableCell>
                    <TableCell onClick={() => this.editDepot(depot)}>
                      {this.depotAddress(depot)}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit depot" aria-label="edit depot">
                        <IconButton
                          aria-label="edit depot"
                          size="small"
                          onClick={() => this.editDepot(depot)}
                        >
                          <EditIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remove depot" aria-label="remove depot">
                        <IconButton
                          aria-label="remove depot"
                          size="small"
                          onClick={() => this.removeDepot(depot)}
                          style={{color: 'red', marginLeft: 20}}
                        >
                          <DeleteOutlineIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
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
