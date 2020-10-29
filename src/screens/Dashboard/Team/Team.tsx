import React from 'react'
import {_GetDefaultProfileImage, SIDE_PANEL_VIEW} from 'constants/index'
import { raTOGGLE_SIDEPANEL } from 'appredux/actions'
import MemberItem from './utils/TeamMemberItem'
import {getTeam} from 'constants/Api'
import { connect } from 'react-redux'
import {ISupplierUserProfile} from 'constants/interfaces'
import Loader from "components/Loader/Loader";
import AddIcon from "@material-ui/icons/Add";
import {Button, IconButton, TableFooter, TablePagination} from "@material-ui/core";
import Paper from "@material-ui/core/Paper";
import Table from "@material-ui/core/Table";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import TableCell from "@material-ui/core/TableCell";
import TableBody from "@material-ui/core/TableBody";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import TablePaginationActions from "@material-ui/core/TablePagination/TablePaginationActions";
import TableContainer from "@material-ui/core/TableContainer";
import EditIcon from '@material-ui/icons/Edit';
import DeleteOutlineIcon from '@material-ui/icons/DeleteOutline';

type TeamProps = {
    user: ISupplierUserProfile
}

export class Team extends React.Component<TeamProps>{

    state: {
        isLoading: boolean
        team: ISupplierUserProfile[]
    } = {
        isLoading: true,
        team: [],
    }

    addMember() {
        const type = {
            panelType: SIDE_PANEL_VIEW.ADD_TEAM_MEMBER,
            data: {}
        }
        raTOGGLE_SIDEPANEL(true, type, false)
    }

    componentDidMount(){
        this.setState({isLoading: true}, () => {
            getTeam()
                .then((team: ISupplierUserProfile[]) => {
                    this.setState({ team, isLoading: false })
                })
                .catch(err => {
                    alert("Error loading team members");
                    console.error(err);
                    this.setState({ team: [], isLoading: false })
                })
        })
    }

    editTeamMember(teamMember: ISupplierUserProfile) {
        const type = {
            panelType: SIDE_PANEL_VIEW.EDIT_TEAM_MEMBER,
            data: teamMember
        }
        raTOGGLE_SIDEPANEL(true, type, false)
    }

    removeTeamMember(teamMember: ISupplierUserProfile) {
        const type = {
            panelType: SIDE_PANEL_VIEW.REMOVE_TEAM_MEMBER,
            data: teamMember
        }
        raTOGGLE_SIDEPANEL(true, type, false)
    }

    render() {
        const { team, isLoading } = this.state
        const { user } = this.props

        return (
            <div className="teams-container page-container roboto">
                <div className="teams-title">My Team</div>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => this.addMember()}
                    size="small"
                    className="teams-btn"
                >
                    Add Team Member
                </Button>
                {isLoading ? <Loader/> :
                    team.length === 0 ?
                        <div className="teams-section">
                            <div className="p-8 my-8">
                                No team members
                            </div>
                        </div>
                        :
                        <TableContainer component={Paper}>
                            <Table className="team-table" aria-label="team table" size="small">
                                <TableBody>
                                    {team.map((teamMember, index) => (
                                        <TableRow className="team-row" key={teamMember.id} >
                                            <TableCell className="index-col" align="right">
                                                {index}
                                            </TableCell>
                                            <TableCell className="profile-col">
                                                <div className="img-holder"><img className="img" src={teamMember.pictureUrl} alt={teamMember.name}/></div>
                                                <div className="member-name">{teamMember.name} {teamMember.surname}</div>
                                            </TableCell>
                                            <TableCell>
                                                {teamMember.email}
                                            </TableCell>
                                            <TableCell>
                                                {teamMember.phone}
                                            </TableCell>
                                            <TableCell align="right">
                                                <Button
                                                    startIcon={<EditIcon />}
                                                    onClick={() => this.editTeamMember(teamMember)}
                                                    size="small"
                                                >
                                                    Edit
                                                </Button>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Button
                                                    startIcon={<DeleteOutlineIcon />}
                                                    onClick={() => this.removeTeamMember(teamMember)}
                                                    size="small"
                                                    style={{color: "red"}}
                                                >
                                                    Remove
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                }
            </div>
        )
    }
}

function mapStateToProps(state: any) {
    return ({
        user: state.user,
    });
}

export default connect(mapStateToProps)(Team)
