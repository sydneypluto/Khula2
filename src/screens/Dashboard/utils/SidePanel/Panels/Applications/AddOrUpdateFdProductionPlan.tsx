import React, {useEffect, useState} from 'react';
import {
  IFdCrop,
  IFdProductionPlan,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {apiGetFdCrops, apiUpdateFdProductionPlans} from 'constants/Api';
import {
  FdProductionPlanForm,
  Submission,
} from 'components/applications/FdProductionPlanForm';
import {Route} from 'react-router-dom';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Button} from '@material-ui/core';

const AddOrUpdateFdProductionPlan = (props: {
  user: ISupplierUserProfile;
  plan?: IFdProductionPlan;
  applicationId: number;
}) => {
  const [crops, setCrops] = useState<IFdCrop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);

  const isAdding = !props.plan?.id;

  /* ─────────── Load crops once ─────────── */
  useEffect(() => {
    apiGetFdCrops()
      .then(setCrops)
      .catch((err) => console.error('failed to load crops', err));
  }, []);

  const handleCancel = () => reduxToggleSidePanel(false, null);

  /* ─────────── Submit handler ─────────── */
  const handleSubmit = (submission: Partial<Submission>) => {
    setIsLoading(true);

    apiUpdateFdProductionPlans([
      {
        id: props.plan?.id ? parseInt(props.plan.id) : undefined,
        applicationId: props.applicationId,
        cropId: parseInt(submission.cropId!),
        numberOfHectares: submission.numberOfHectares!,
        estimatedYield: submission.estimatedYield!,
        estimatedPrice: submission.estimatedPrice,
        plantingDate: new Date(submission.plantingDate!),
        plantPopulation: submission.plantPopulation,
        irrigation: submission.irrigation,
        areaOfDryLand: submission.areaOfDryLand,
        areaUnderIrrigation: submission.areaUnderIrrigation,
        notes: submission.notes ?? '',
      },
    ])
      .then(() => setHasSuccessfullyUpdated(true))
      .catch((err) => {
        alert(
          'Failed to update production plan at the moment. Please try again later',
        );
        console.error('Failed to update production plan', err);
      })
      .finally(() => setIsLoading(false));
  };

  const canWrite = true; // adjust per-role if needed

  /* ─────────── Success screen ─────────── */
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
                  ? 'Production Plan added successfully'
                  : 'Production Plan updated successfully'}
              </div>
            </div>
            <div className="btn-container">
              <Button
                className="primary-btn"
                variant="outlined"
                color="primary"
                disabled={isLoading}
                onClick={() => window.location.reload()}
              >
                Refresh
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  /* ─────────── Form ─────────── */
  return (
    <FdProductionPlanForm
      productionPlan={props.plan}
      crops={crops}
      isLoading={isLoading}
      submitButtonTitle={isAdding ? 'Add' : 'Update'}
      onSubmit={handleSubmit}
      cancelButtonTitle="Cancel"
      onCancel={handleCancel}
      readonly={!canWrite}
    />
  );
};

export default AddOrUpdateFdProductionPlan;
