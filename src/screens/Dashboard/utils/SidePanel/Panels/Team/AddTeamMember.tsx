import React from 'react'
import TextField from '@material-ui/core/TextField'
import { addTeamMember } from 'constants/Api'
import { raTOGGLE_SIDEPANEL } from 'appredux/actions'
import Loader from 'components/Loader/Loader'
import {IGenericResponseDTO, ISupplierUserInput, ISupplierUserProfile} from "constants/interfaces";
import {connect} from "react-redux";
import CheckIcon from "components/CheckIcon/CheckIcon";

type AddTeamMemberProps = {
    user: ISupplierUserProfile
}

class AddTeamMember extends React.Component<AddTeamMemberProps> {

    state = {
        name: "",
        surname: "",
        email: "",
        emailError: "",
        phone: "",
        phoneError: "",
        password: "",
        passwordError: "",
        confirmPassword: "",
        confirmPasswordError: "",
        shouldShowSuccess: false,
        isLoading: false,
    }

    componentDidMount() {
    }

    handleText(e: any) {
        const input = e.target
        this.setState({
            [input.name]: input.value,
            [`${input.name}Error`]: null
        })
    }

    cancel() {
        raTOGGLE_SIDEPANEL(false, undefined)
    }

    submit() {
        const { user } = this.props
        this.setState({ isLoading: true }, () => {
            //todo add support for more team member fields: isActive, latlong, pictureUrl, roles
            const teamMember: ISupplierUserInput = {
                name: this.state.name,
                surname: this.state.surname,
                email: this.state.email,
                phone: this.state.phone,
                password: this.state.password,
                address: "",
                isActive: true,
                latlong: "",
                depotId: user.depot ? parseInt(String(user.depot.id)) : undefined,
            }
            addTeamMember(user, teamMember).then((data: IGenericResponseDTO) => {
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
        const {email, phone, password, confirmPassword} = this.state;

        const emailRegex = new RegExp(/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/)
        const phoneRegex = new RegExp(/^\d+$/)
        const passwordRegex = new RegExp(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9])(?!.*\s).{8,15}$/)

        const emailError = (emailRegex.test(email)) ? null : "Please enter a valid email"
        const phoneError = (phoneRegex.test(phone)) ? null : "Please enter a valid number"
        const passwordError = (passwordRegex.test(password)) ? null : "Password should be 8 to 15 characters long and contain at least one lowercase letter, one uppercase letter, one numeric digit, and one special character"
        const confirmPasswordError = (password === confirmPassword) ? null : "Passwords do not match"

        this.setState({emailError, phoneError, passwordError, confirmPasswordError})
        if (!emailError && !phoneError && !passwordError && !confirmPasswordError)
            this.submit()
    }

    fieldsCompleted() {
        const { name, surname, email, phone, password, confirmPassword } = this.state
        return name.length > 0
            && surname.length > 0
            && email.length > 0
            && phone.length > 0
            && password.length > 0
            && confirmPassword.length > 0
    }

    render() {
        const {
            name,
            surname,
            email,
            emailError,
            phone,
            phoneError,
            password,
            passwordError,
            confirmPassword,
            confirmPasswordError,
            shouldShowSuccess,
            isLoading,
        } = this.state

        return (

            <div className="add-member-container roboto">
                {
                    !shouldShowSuccess &&
                    <div>
                        <div className="header">Team member details</div>
                        <div className="sub-header">Tell us more about your team member</div>
                        <div className="form">
                            <form noValidate autoComplete="off">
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
                                <br/>
                                <TextField
                                    name="password"
                                    className="text-input"
                                    label="Password"
                                    variant="outlined"
                                    type="password"
                                    helperText={passwordError}
                                    value={password}
                                    onChange={(e) => this.handleText(e)}
                                />
                                <br/>
                                <TextField
                                    name="confirmPassword"
                                    className="text-input"
                                    label="Confirm Password"
                                    variant="outlined"
                                    type="password"
                                    helperText={confirmPasswordError}
                                    value={confirmPassword}
                                    onChange={(e) => this.handleText(e)}
                                />
                            </form>
                            <div className="btns row">
                                <div className="bck-btn next-btn white-btn pointer" onClick={() => this.cancel()} >Cancel</div>
                                <div className="bck-btn next-btn pointer" onClick={() => this.validate()} style={{ backgroundColor: this.fieldsCompleted() ? "" : "#c7c7c7" }}>
                                    {isLoading ?
                                        <Loader secondary /> :
                                        "Add to team"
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
                                This member has been successfully added to your team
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

export default connect(mapStateToProps)(AddTeamMember)
