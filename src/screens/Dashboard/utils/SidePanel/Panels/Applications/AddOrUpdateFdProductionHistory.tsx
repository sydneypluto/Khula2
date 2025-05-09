import React, {useEffect, useMemo, useState} from 'react';
import {
  IFdCrop,
  IFdProductionHistory,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {apiGetFdCrops, apiUpdateFdProductionHistory} from 'constants/Api';
import {Submission} from 'components/applications/FdProductionHistoryForm';
import {FdProductionHistoryForm} from 'components/applications/FdProductionHistoryForm';
import {Route} from 'react-router-dom';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Button} from '@material-ui/core';

const AddOrUpdateFdProductionHistory = (props: {
  user: ISupplierUserProfile;
  cropId: string;
  applicationId: number;
  farmId: number;
  allHistory: IFdProductionHistory[];
}) => {
  const [crops, setCrops] = useState<IFdCrop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    apiGetFdCrops()
      .then((crops) => setCrops(crops))
      .catch((err) => {
        console.error('failed to load crops', err);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleCancel = () => {
    reduxToggleSidePanel(false, null);
  };

  const handleSubmit = (submission: Partial<Submission>[]) => {
    setIsLoading(true);
    Promise.all(
      submission.map((item) => {
        return apiUpdateFdProductionHistory({
          id: item.id ? item.id.toString() : undefined,
          cropId: parseInt(item.cropId!),
          numberOfHectaresFarmed: item.numberOfHectaresFarmed!,
          yieldPerHectare: item.yieldPerHectare!,
          year: item.year!,
          farmId: item.farmId || props.farmId,
          applicationId: props.applicationId,
        });
      }),
    )
      .then(() => setHasSuccessfullyUpdated(true))
      .catch((err) => {
        alert(
          'Failed to update production history at the moment. Please try again later',
        );
        console.error('Failed to update production history', err);
      })
      .finally(() => setIsLoading(false));
  };

  const canWrite = true;

  const formData = useMemo(() => {
    const formData: Partial<Submission>[] = [];
    const prevYears = [2024, 2023, 2022];
    for (const prevYear of prevYears) {
      const existing = props.allHistory.find(
        (item) => item.year === prevYear && item.crop?.id === props.cropId,
      );
      if (existing)
        formData.push({
          id: existing.id,
          cropId: existing.crop?.id,
          numberOfHectaresFarmed: existing.numberOfHectaresFarmed,
          yieldPerHectare: existing.yieldPerHectare,
          year: existing.year,
          farmId: existing.farm?.id ? parseInt(existing.farm.id) : undefined,
        });
      else formData.push({year: prevYear, cropId: props.cropId});
    }
    return formData;
  }, [props.cropId, props.allHistory]);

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
                {'Production History updated successfully'}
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
    <FdProductionHistoryForm
      defaultValues={formData}
      allCrops={crops}
      isLoading={isLoading}
      submitButtonTitle={'Update'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
      readonly={!canWrite}
    />
  );
};

export default AddOrUpdateFdProductionHistory;
