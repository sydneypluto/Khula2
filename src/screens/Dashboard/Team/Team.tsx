import React from 'react'
import { SIDE_PANEL_VIEW } from 'constants/index'
import { raTOGGLE_SIDEPANEL } from 'appredux/actions'
import MemberItem from './utils/TeamMemberItem'
import {getTeam} from 'constants/Api'
import { connect } from 'react-redux'
import {ISupplierUserProfile} from 'constants/interfaces'

type TeamProps = {
    user: ISupplierUserProfile
}

export class Team extends React.Component<TeamProps>{

    state = {
        team: [],
    }

    addMember() {
        const type = {
            panelType: SIDE_PANEL_VIEW.ADD_TEAM_MEMBER,
            data: {}
        }
        raTOGGLE_SIDEPANEL(true, type, true)
    }

    //todo loading indicator and message when there aren't any team members
    componentDidMount(){
        getTeam().then((team: any) => {
            this.setState({ team })
        })
    }

    render() {
        const { team } = this.state
        const { user } = this.props

        return (
            <div className="teams-container page-container roboto">
                <div className="teams-title">My Team</div>
                <div className="teams-btn pointer" onClick={() => this.addMember()}>+ Add team member </div>
                <div className="teams-section">
                    {
                        team && team.map((data, index) =>
                            <div className="teams-line-item" key={index}>
                                <MemberItem teamMember={data} index={index}/>
                            </div>
                        )
                    }
                </div>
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
