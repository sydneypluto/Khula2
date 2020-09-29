import React from 'react'
import TextField from '@material-ui/core/TextField'
import {updateTeamMember} from 'constants/Api'
import CheckIcon from 'components/CheckIcon/CheckIcon'
import { raTOGGLE_SIDEPANEL } from 'appredux/actions'
import Loader from 'components/Loader/Loader'
import {IGenericResponseDTO, ISupplierUserInput, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";

type EditTeamMemberProp = {
    user: ISupplierUserProfile
    teamMember: ISupplierUserProfile,
}

class EditTeamMember extends React.Component<EditTeamMemberProp>{

    state = {
        name: "",
        surname: "",
        email: "",
        emailError: "",
        phone: "",
        phoneError: "",
        shouldShowSuccess: false,
        isLoading: false,
        isActive: true,
    }

    componentDidMount() {
        console.log()
        this.setState({...this.props.teamMember})
    }

    handleText(e: any) {
        const input = e.target
        this.setState({
            nextError: null,
            [input.name]: input.value,
            [`${input.name}Error`]: null
        })
    }

    cancel() {
        raTOGGLE_SIDEPANEL(false, undefined)
    }

    submit() {
        const { user, teamMember } = this.props
        const { name, surname, email, phone } = this.state
        this.setState({ isLoading: true }, () => {

            const update = {
                id: teamMember.id,
                ...name.length > 0 && { name },
                ...surname.length > 0 && { surname },
                ...email.length > 0 && { email },
                ...phone.length > 0 && { phone },
            }

            updateTeamMember(user, update).then((data: IGenericResponseDTO) => {
                if (data.success) {
                    this.setState({ shouldShowSuccess: true, isLoading: false })
                }
                else {
                    alert(data.message)
                }
            }).catch((e: any) => {
                alert(e.message)
                this.setState({ isLoading: false })
            })
        })
    }

    validate = () => {
        const {email, phone} = this.state;

        const emailRegex = new RegExp(/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/)
        const phoneRegex = new RegExp(/^\d+$/)

        const emailError = (emailRegex.test(email)) ? null : "Please enter a valid email"
        const phoneError = (phoneRegex.test(phone)) ? null : "Please enter a valid number"

        this.setState({emailError, phoneError})
        if (!emailError && !phoneError)
            this.submit()
    }

    fieldsCompleted() {
        const { name, surname, email, phone} = this.state
        return name.length > 0
            && surname.length > 0
            && email.length > 0
            && phone.length > 0
    }

    render() {

        const { teamMember } = this.props
        const {
            name,
            surname,
            email,
            emailError,
            phone,
            phoneError,
            shouldShowSuccess,
            isLoading,
        } = this.state

        return (
            <div className="add-member-container roboto">
                {!shouldShowSuccess &&
                    <div>
                        <div className="header"><span className="icon-ios-people"/>Edit team details</div>
                        <div className="row member-info-holder">
                            <div className="img-holder"><img className="img" src={teamMember.pictureUrl} alt={teamMember.name}/></div>
                            <div className="member-info">
                                <div className="member-name">{teamMember.name} {teamMember.surname}</div>
                            </div>
                        </div>
                        <div className="form">
                            <form noValidate autoComplete="off">
                                <div>
                                    <TextField
                                        name="name"
                                        className="text-input"
                                        label="First Name"
                                        variant="outlined"
                                        value={name}
                                        onChange={(e) => this.handleText(e)}
                                    />
                                    <br/>
                                    <TextField
                                        name="surname"
                                        className="text-input"
                                        label="Surname"
                                        variant="outlined"
                                        value={surname}
                                        onChange={(e) => this.handleText(e)}
                                    />
                                    <br/>
                                    <TextField
                                        name="phone"
                                        className="text-input"
                                        label="Phone Number"
                                        variant="outlined"
                                        helperText={phoneError}
                                        value={phone}
                                        onChange={(e) => this.handleText(e)}
                                    />
                                    <br/>
                                    <TextField
                                        name="email"
                                        className="text-input"
                                        label="Email"
                                        variant="outlined"
                                        helperText={emailError}
                                        value={email}
                                        onChange={(e) => this.handleText(e)}
                                    />
                                </div>
                            </form>
                            <div className="btns row">
                                <div className="bck-btn next-btn white-btn pointer" onClick={() => this.cancel()} >Cancel</div>
                                <div className="bck-btn next-btn pointer" onClick={() => this.validate()} style={{ backgroundColor: this.fieldsCompleted() ? "" : "#c7c7c7" }}>
                                    {isLoading ?
                                        <Loader secondary /> :
                                        "Update"
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                }
                {
                    shouldShowSuccess &&
                    <div className="success-container">
                        <div className="mid-section">
                            <div className="success-gif">
                                <CheckIcon />
                            </div>
                            <div className="success-msg">
                                You have successfully updated your team member's details
                            </div>
                        </div>
                        <div className="next-btn pointer" onClick={() => this.cancel()}>Close</div>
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

export default connect(mapStateToProps)(EditTeamMember)
