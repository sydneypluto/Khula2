import React from 'react';
import {connect} from 'react-redux';
import {Switch, Route, useHistory} from 'react-router-dom';
import dotenv from 'dotenv';
import 'App.css';
import 'assets/styles/index.css';
import NavigationService from 'constants/NavigationService';
import {Loader} from './components';
import Dashboard from 'screens/Dashboard/Dashboard';
import Login from 'screens/Auth/Login/Login';
import {lshGETAUTH} from 'constants/LocalStorageService';
import {apiSAVEMYPROFILE} from 'constants/Api';
import TokenExpiredScreen from './screens/Auth/TokenExpiredScreen/TokenExpiredScreen';
import {createMuiTheme, ThemeProvider} from '@material-ui/core';

type AppProps = {
  user: any;
  history: any;
  location: any;
};

/**
 * Main entry point for the platform
 */
class App extends React.Component<AppProps> {
  state: {
    loading: boolean;
  } = {
    loading: false, // TODO: Set to true when auth is integrated
  };
  componentDidMount() {
    const {user, history} = this.props;
    NavigationService.setTopLevelNavigator(history);
    dotenv.config();
    console.log('Environment:', process.env.REACT_APP_ENV);
    if (JSON.stringify(user) === '{}') {
      this.setState({loading: true}, () => {
        lshGETAUTH()
          .then((token) => {
            if (token) {
              apiSAVEMYPROFILE()
                .then(() => {
                  const pathName = history.location
                    ? history.location.pathname
                      ? history.location.pathname
                      : ''
                    : '';
                  this.setState({loading: false});
                  if (pathName.indexOf('login') > -1) {
                    NavigationService.navigate('/');
                  }
                })
                .catch((e) => {
                  console.log('App get profile error:', e);
                  this.setState({loading: false});
                });
            } else {
              this.setState({loading: false});
              NavigationService.navigate('/login');
            }
          })
          .catch((e) => console.log('error:', e));
      });
    }
  }
  render() {
    const {loading} = this.state;
    return loading ? (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100vw',
          height: '100vh',
          flexDirection: 'column',
        }}
      >
        <Loader size={80} />
        <div style={{marginTop: '1rem'}}>Loading</div>
      </div>
    ) : (
      <Switch>
        <Route path="/token-expired" exact component={TokenExpiredScreen} />
        <Route path="/login" exact component={Login} />
        <Route path="/" component={Dashboard} />
      </Switch>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};

const theme = createMuiTheme({
  palette: {
    primary: {
      main: '#387C3F', // Khula green
    },
  },
});

const MainApp = (...props: any) => {
  const history = useHistory();
  return (
    <ThemeProvider theme={theme}>
      <App history={history} {...props[0]} />
    </ThemeProvider>
  );
};

export default connect(mapStateToProps)(MainApp);
