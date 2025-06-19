import React, {useState} from 'react';
import {IFdProductionCost, ISupplierUserProfile} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {Route} from 'react-router-dom';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Button} from '@material-ui/core';
import {
  FdProductionCostForm,
  Submission,
} from 'components/applications/FdProductionCostForm';
import {apiUpsertFdProductionCost} from 'constants/Api';

const AddOrUpdateFdProductionCost = (props: {
  user: ISupplierUserProfile;
  productionCost?: IFdProductionCost;
  cropId: number;
  applicationId: number;
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);

  const isAdding = !props.productionCost?.id;

  const handleCancel = () => {
    reduxToggleSidePanel(false, null);
  };

  const handleSubmit = (submission: Submission) => {
    setIsLoading(true);
    apiUpsertFdProductionCost({
      id: parseInt(props.productionCost?.id || submission.id) || undefined,
      applicationId: props.applicationId,
      cropId: props.cropId || parseInt(props.productionCost?.crop?.id!),
      plantingDate: submission.plantingDate,
      year: submission.year,
      numberOfHectares: submission.numberOfHectares,
      seed: submission.seed,
      fertiliser: submission.fertiliser,
      chemical: submission.chemical,
    })
      .then(() => {
        setHasSuccessfullyUpdated(true);
      })
      .catch((err) => {
        alert(
          'Failed to update production cost at the moment. Please try again later',
        );
        console.error('Failed to update production cost', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const canWrite = true;

  if (hasSuccessfullyUpdated) {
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
                  ? 'Production Cost added successfully'
                  : 'Production Cost updated successfully'}
              </div>
            </div>
            <div className="btn-container">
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
    <FdProductionCostForm
      productionCost={props.productionCost}
      isLoading={isLoading}
      submitButtonTitle={isAdding ? 'Add' : 'Update'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
      readonly={!canWrite}
    />
  );
};

export default AddOrUpdateFdProductionCost;
