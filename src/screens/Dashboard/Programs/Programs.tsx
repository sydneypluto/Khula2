import React from 'react';
import {IRouteScreenProps, ISupplierUserProfile} from 'constants/interfaces';
import {
  Box,
  Button,
  ButtonGroup,
  Snackbar,
  Typography,
} from '@material-ui/core';
import {connect} from 'react-redux';
import AddIcon from '@material-ui/icons/Add';
import NavigationService from 'services/NavigationService';

type ProgramsProps = IRouteScreenProps & {
  user: ISupplierUserProfile;
};

class Programs extends React.Component<ProgramsProps> {
  state: {
    isLoading: boolean;
    isRefreshing: boolean;
    showRefreshedSnackbar: boolean;
    fetchSize: number;
  } = {
    isLoading: true,
    isRefreshing: false,
    showRefreshedSnackbar: false,
    fetchSize: 20,
  };

  openCreateProgram() {
    NavigationService.navigate('create-program');
  }

  handleFetchSizeUpdate(size?: number) {
    this.setState({fetchSize: size}, () => {
      this.refreshPrograms();
    });
  }

  refreshPrograms() {
    this.setState({isRefreshing: true}, () => {
      // apiGetDepotQuotes(this.state.fetchSize)
      new Promise((resolve) => setTimeout(() => resolve([]), 1000))
        .then(() => {
          // reduxSetPrograms(programs);
          this.setState({showRefreshedSnackbar: true});
        })
        .catch((err) => {
          alert('Failed to load programs. Please try again later');
          console.error(err);
        })
        .finally(() => this.setState({isLoading: false, isRefreshing: false}));
    });
  }

  render() {
    const {
      isLoading,
      isRefreshing,
      showRefreshedSnackbar,
      fetchSize,
    } = this.state;
    const canWrite = true;
    return (
      <>
        <div className="table-screen programs-container">
          <Typography variant="h5" className="page-title">
            Programs
          </Typography>
          <Box className="actions-row">
            {canWrite && (
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => this.openCreateProgram()}
                size="small"
                className="teams-btn"
                color={'primary'}
              >
                New Program
              </Button>
            )}
            <div style={{flex: 1}} />
            <ButtonGroup variant="text">
              {[20, 50, undefined].map((size, index) => (
                <Button
                  key={index}
                  variant={fetchSize === size ? 'contained' : 'text'}
                  disabled={isLoading || isRefreshing}
                  disableElevation
                  onClick={() => this.handleFetchSizeUpdate(size)}
                  size={'small'}
                >
                  {size || 'All'}
                </Button>
              ))}
            </ButtonGroup>
          </Box>
          <Snackbar
            anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            open={showRefreshedSnackbar}
            onClose={() => this.setState({showRefreshedSnackbar: false})}
            autoHideDuration={3000}
            message="Programs refreshed"
          />
        </div>
      </>
    );
  }
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
  };
};
export default connect(mapStateToProps)(Programs);
