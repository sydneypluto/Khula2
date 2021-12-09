import React from 'react';
import {IRouteScreenProps} from 'constants/interfaces';
import Banner from 'assets/images/banner.png';
import Logo from 'assets/images/khula-logo-badge-green.svg';
import AuthButton from '../utils/AuthButton/AuthButton';
import NavigationService from 'services/NavigationService';
import {apiLOGIN} from 'constants/Api';
import TextField from '@material-ui/core/TextField';

/**
 * Component displaying login screen
 */
export default class Login extends React.Component<IRouteScreenProps> {
  state: {
    username: string;
    password: string;
    loading: boolean;
  } = {
    username: '',
    password: '',
    loading: false,
  };
  doLogin() {
    const {username, password} = this.state;
    this.setState({loading: true}, () => {
      apiLOGIN(username, password)
        .then((response) => {
          if (response.success) {
            NavigationService.navigate('/');
            this.setState({loading: false});
          } else {
            this.setState({nextError: response.message, loading: false});
            alert(response.message);
          }
        })
        .catch((e) => {
          this.setState({nextError: e.message, loading: false});
          alert(e.message);
        });
    });
  }
  render() {
    const {username, password, loading} = this.state;
    return (
      <div
        className="login-container  animate__animated animate__fadeIn"
        style={{backgroundImage: `url(${Banner})`}}
      >
        <img src={Logo} className="logo" alt="logo" />
        <div className="form-container">
          <div className="header animate__animated animate__fadeInDown">
            Log in to your Khula account!
          </div>
          <div className="sub-header animate__animated animate__fadeInDown">
            Log in to your account so you explore the Market and buy good food
            anywhere
          </div>
          <div className="form animate__animated animate__fadeInUp">
            <TextField
              name="email"
              className="text-input text-input-on-dark"
              label="Email"
              variant="outlined"
              value={username}
              onChange={(e) => {
                this.setState({username: e.target.value});
              }}
            />
            <br />
            <TextField
              name="password"
              className="text-input text-input-on-dark"
              label="Password"
              variant="outlined"
              type="password"
              color="primary"
              onChange={(e) => {
                this.setState({password: e.target.value});
              }}
            />
            <AuthButton
              loading={loading}
              disabled={!(username.length > 0 && password.length > 0)}
              onClick={() => this.doLogin()}
              title="Login"
              style={{margin: 'auto', marginTop: 30}}
            />
          </div>
        </div>
      </div>
    );
  }
}
