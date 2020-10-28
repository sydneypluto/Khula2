import React from 'react'
import { SIDE_PANEL_VIEW } from 'constants/index'
import { raTOGGLE_SIDEPANEL } from 'appredux/actions'
import MemberItem from './utils/TeamMemberItem'
import {getTeam} from 'constants/Api'
import { connect } from 'react-redux'
import {ISupplierUserProfile} from 'constants/interfaces'
import Loader from "components/Loader/Loader";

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

    render() {
        const { team, isLoading } = this.state
        const { user } = this.props

        return (
            <div className="teams-container page-container roboto">
                <div className="teams-title">My Team</div>
                <div className="teams-btn pointer" onClick={() => this.addMember()}>+ Add team member </div>
                {isLoading ? <Loader/> :
                    team.length === 0 ?
                        <div className="teams-section">
                            <div className="p-8 my-8">
                                No team members
                            </div>
                        </div>
                        :
                        <div className="teams-section">
                            {team.map((teamMember, index) =>
                            <div className="teams-line-item" key={index}>
                                <MemberItem teamMember={teamMember} index={index}/>
                            </div>
                            )}
                        </div>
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
