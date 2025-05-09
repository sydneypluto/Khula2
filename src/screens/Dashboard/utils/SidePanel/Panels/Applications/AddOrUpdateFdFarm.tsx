import React, {useState} from 'react';
import {Button} from '@material-ui/core';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {IFdFarm, ISupplierUserProfile} from 'constants/interfaces';
import {FdFarmForm} from 'components/applications/FdFarmForm';
import {reduxToggleSidePanel} from 'appredux/actions';
import {apiUpdateFarm} from 'constants/Api';

const AddOrUpdateFdFarm = (props: {
  user: ISupplierUserProfile;
  farm?: IFdFarm;
}) => {
  const [farm, setFarm] = useState(props.farm);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyCreatedFarm, setHasSuccessfullyCreatedFarm] = useState(
    false,
  );

  const isAdding = !props.farm;

  const handleSubmit = (farm: Partial<IFdFarm>) => {
    if (!canWrite) return;
    setIsLoading(true);
    apiUpdateFarm({
      farmId: parseInt(farm.id!),
      name: farm.name,
      description: farm.description,
      numberOfLeasedHectares: farm.numberOfLeasedHectares,
      ownedHectares: farm.ownedHectares,
      irrigatedHectares: farm.irrigatedHectares,
      drylandHectares: farm.drylandHectares,
    })
      .then((farmUpdate) => {
        setHasSuccessfullyCreatedFarm(true);
      })
      .catch((err) => {
        alert('Failed to save farm at the moment. Please try again later');
        console.error('Failed to save farm', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleCancel = () => {
    reduxToggleSidePanel(false, null);
  };

  const canWrite = true;

  if (hasSuccessfullyCreatedFarm) {
    return (
      <Route
        render={() => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">
                {isAdding
                  ? 'Farm added successfully'
                  : 'Farm updated successfully'}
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
                    setFarm(undefined);
                    setHasSuccessfullyCreatedFarm(false);
                  }}
                >
                  Add another farm
                </Button>
              )}
              <Button
                className="primary-btn"
                type="submit"
                variant="outlined"
                color="primary"
                disabled={isLoading}
                onClick={() => {
                  window.location.reload();
                }}
              >
                Refresh
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  return (
    <FdFarmForm
      farm={farm}
      isLoading={isLoading}
      submitButtonTitle={isAdding ? 'Add' : 'Update'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
      readonly={!canWrite}
    />
  );
};

export default AddOrUpdateFdFarm;
