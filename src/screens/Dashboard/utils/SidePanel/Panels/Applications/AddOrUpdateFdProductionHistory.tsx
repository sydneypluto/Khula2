import React, {useEffect, useMemo, useState} from 'react';
import {
  IFdCrop,
  IFdProductionHistory,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {apiGetFdCrops} from 'constants/Api';
import {Submission} from 'components/applications/FdProductionHistoryForm';
import {FdProductionHistoryForm} from 'components/applications/FdProductionHistoryForm';

const AddOrUpdateFdProductionHistory = (props: {
  user: ISupplierUserProfile;
  cropId: string;
  allHistory: IFdProductionHistory[];
}) => {
  const [crops, setCrops] = useState<IFdCrop[]>([]);
  const [isLoading, setIsLoading] = useState(false);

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

  const handleSubmit = (submission: Partial<IFdProductionHistory>[]) => {
    setIsLoading(true);
    // Mock save function with a timeout
    new Promise<void>((resolve) => setTimeout(resolve, 1000))
      .then(() => {
        console.log('Saved production history:', submission);
        reduxToggleSidePanel(false, null);
      })
      .catch((err) => {
        console.error('Failed to save production history', err);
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
        });
      else formData.push({year: prevYear, cropId: props.cropId});
    }
    return formData;
  }, [props.cropId, props.allHistory]);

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
