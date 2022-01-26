import React, {useState} from 'react';
import {Button} from '@material-ui/core';
import {NavigationService} from 'services/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {IDepot} from 'constants/interfaces';
import {DepotForm} from 'components/DepotForm/DepotForm';

type DepotInput = {
  name: string;
  contact: string;
  phone: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  address5: string;
};

export default function AddOrUpdateDepot(props: {depot?: IDepot}) {
  const [depot, setDepot] = useState(props.depot);
  const [isLoading, setIsLoading] = useState(false);
  const [
    hasSuccessfullyCreatedDepot,
    setHasSuccessfullyCreatedDepot,
  ] = useState(false);

  const isAdding = !props.depot;
  const isUpdating = !isAdding;

  const handleSubmit = (depot: DepotInput) => {
    setIsLoading(true);
    new Promise((resolve) => setTimeout(resolve, 2000))
      .then(() => isAdding && console.log('adding depot'))
      .then(() => isUpdating && console.log('updating depot'))
      .then(() => console.log({depot}))
      .then(() => setHasSuccessfullyCreatedDepot(true))
      .catch((err) => {
        alert('Failed to update depot at the moment. Please try again later');
        console.error('Failed to add depot', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleCancel = () => {
    raTOGGLESIDEPANEL(false, null);
  };

  if (hasSuccessfullyCreatedDepot) {
    return (
      <Route
        render={({history}) => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">
                {isAdding
                  ? 'Depot added successfully'
                  : 'Depot updated successfully'}
              </div>
            </div>
            <div className="btn-container">
              {isAdding && (
                <Button
                  className="primary-btn alt-button"
                  type="submit"
                  variant="outlined"
                  disabled={isLoading}
                  onClick={() => {
                    setDepot(undefined);
                    setHasSuccessfullyCreatedDepot(false);
                  }}
                >
                  Add another depot
                </Button>
              )}
              <Button
                className="primary-btn"
                type="submit"
                variant="outlined"
                color="primary"
                disabled={isLoading}
                onClick={() => {
                  raTOGGLESIDEPANEL(false, null);
                  NavigationService.navigate('/');
                  setTimeout(() => NavigationService.navigate('/depots'), 50);
                }}
              >
                View Depots
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  return (
    <DepotForm
      depot={depot}
      isLoading={isLoading}
      submitButtonTitle={isAdding ? 'Add Depot' : 'Update Depot'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
    />
  );
}
