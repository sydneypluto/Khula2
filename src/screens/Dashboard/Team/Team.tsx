import React from 'react';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import {apiGETTEAM} from 'constants/Api';
import {connect} from 'react-redux';
import {ISupplierUserProfile} from 'constants/interfaces';
import Loader from 'components/Loader/Loader';
import AddIcon from '@material-ui/icons/Add';
import {Button, IconButton, Tooltip, Typography} from '@material-ui/core';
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
export class Team extends React.Component<TeamProps> {
  state: {
    isLoading: boolean;
    team: ISupplierUserProfile[];
    hoverIndex: number;
  } = {
    isLoading: true,
    team: [],
    hoverIndex: -1,
  };

  addMember() {
    const type = {
      panelType: ESidePanelView.ADD_TEAM_MEMBER,
      data: {},
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  componentDidMount() {
    this.setState({isLoading: true}, () => {
      apiGETTEAM()
        .then((team: ISupplierUserProfile[]) => {
          this.setState({team, isLoading: false});
        })
        .catch((err) => {
          alert('Error loading team members');
          console.error(err);
          this.setState({team: [], isLoading: false});
        });
    });
  }

  editTeamMember(teamMember: ISupplierUserProfile) {
    const type = {
      panelType: ESidePanelView.EDIT_TEAM_MEMBER,
      data: teamMember,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  removeTeamMember(teamMember: ISupplierUserProfile) {
    const type = {
      panelType: ESidePanelView.REMOVE_TEAM_MEMBER,
      data: teamMember,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  render() {
    const {team, isLoading, hoverIndex} = this.state;

    return (
      <div className="teams-container page-container roboto">
        {/* <div className="teams-title">My Team</div>*/}
        <Typography variant="h5" className="page-title">
          My Team
        </Typography>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={() => this.addMember()}
          size="small"
          className="teams-btn"
          color={'primary'}
        >
          Add Team Member
        </Button>
        {isLoading ? (
          <Loader />
        ) : team.length === 0 ? (
          <div className="teams-section">
            <div className="p-8 my-8">No team members</div>
          </div>
        ) : (
          <TableContainer
            component={(props) => (
              <Paper {...props} variant="outlined" square={false} />
            )}
          >
            <Table className="team-table" aria-label="team table">
              <TableHead>
                <TableCell>{/* image */}</TableCell>
                <TableCell>First Name</TableCell>
                <TableCell>Surname</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Cell</TableCell>
                <TableCell>{/* buttons */}</TableCell>
              </TableHead>
              <TableBody>
                {team.map((teamMember, index) => (
                  <TableRow
                    className="team-row"
                    key={teamMember.id}
                    onMouseEnter={() => this.setState({hoverIndex: index})}
                    onMouseLeave={() => this.setState({hoverIndex: -1})}
                  >
                    <TableCell
                      className="profile-col"
                      onClick={() => this.editTeamMember(teamMember)}
                    >
                      <div className="img-holder">
                        <img
                          className="img"
                          src={teamMember.pictureUrl}
                          alt={teamMember.name}
                        />
                      </div>
                    </TableCell>
                    <TableCell onClick={() => this.editTeamMember(teamMember)}>
                      {teamMember.name}
                    </TableCell>
                    <TableCell onClick={() => this.editTeamMember(teamMember)}>
                      {teamMember.surname}
                    </TableCell>
                    <TableCell onClick={() => this.editTeamMember(teamMember)}>
                      {teamMember.email}
                    </TableCell>
                    <TableCell onClick={() => this.editTeamMember(teamMember)}>
                      {teamMember.phone}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip
                        title="Edit team member"
                        aria-label="edit team member"
                      >
                        <IconButton
                          aria-label="edit team member"
                          size="small"
                          onClick={() => this.editTeamMember(teamMember)}
                          className={hoverIndex !== index ? 'hidden' : ''}
                        >
                          <EditIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip
                        title="Remove team member"
                        aria-label="remove team member"
                      >
                        <IconButton
                          aria-label="remove team member"
                          size="small"
                          onClick={() => this.removeTeamMember(teamMember)}
                          style={{color: 'red', marginLeft: 20}}
                          className={hoverIndex !== index ? 'hidden' : ''}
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

export default connect(mapStateToProps)(Team);
