import React, {useEffect, useState} from 'react';
import {
  IFdCrop,
  IFdProductionPlan,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {apiGetFdCrops} from 'constants/Api';
import {
  FdProductionPlanForm,
  Submission,
} from 'components/applications/FdProductionPlanForm';

const AddOrUpdateFdProductionPlan = (props: {
  user: ISupplierUserProfile;
  plan?: IFdProductionPlan;
}) => {
  const [crops, setCrops] = useState<IFdCrop[]>([]);
  const [isLoading] = useState(false);
  // const [hasSuccessfullyCreatedUser, setHasSuccessfullyCreatedUser] = useState(
  //   false,
  // );

  const isAdding = !props.plan?.id;

  useEffect(() => {
    apiGetFdCrops()
      .then((crops) => setCrops(crops))
      .catch((err) => {
        console.error('failed to load crops', err);
      });
  }, []);

  const handleCancel = () => {
    reduxToggleSidePanel(false, null);
  };

  const handleSubmit = (submission: Partial<Submission>) => {};

  const canWrite = true;

  return (
    <FdProductionPlanForm
      productionPlan={props.plan}
      crops={crops}
      isLoading={isLoading}
      submitButtonTitle={isAdding ? 'Add' : 'Update'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
      readonly={!canWrite}
    />
  );
};

export default AddOrUpdateFdProductionPlan;
