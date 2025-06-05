import React, {useEffect, useState} from 'react';
import {
  IFdFarmAssetType,
  IFdFarmAssetList,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {apiGetFdAssets, apiUpsertFarmAsset} from 'constants/Api';
import {Route} from 'react-router-dom';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Box, Button} from '@material-ui/core';
import {
  FdFarmAssetForm,
  Submission,
} from 'components/applications/FdFarmAssetForm';
import {Skeleton} from '@material-ui/lab';
import {EAssetCondition} from 'constants/index';

const AddOrUpdateFdAsset = (props: {
  user: ISupplierUserProfile;
  asset?: IFdFarmAssetType;
  applicationId: number;
  farmId: number;
}) => {
  const [allAssets, setAllAssets] = useState<IFdFarmAssetList[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);

  const isAdding = !props.asset?.id;

  useEffect(() => {
    apiGetFdAssets()
      .then((assets) => setAllAssets(assets))
      .catch((err) => {
        alert('Failed to load asset list. Please try again later.');
        console.error('Failed to load asset list', err);
      });
  }, []);

  const handleCancel = () => {
    reduxToggleSidePanel(false, null);
  };

  const handleSubmit = (submission: Submission) => {
    setIsLoading(true);
    apiUpsertFarmAsset({
      id: props.asset?.id ? parseInt(props.asset?.id) : undefined,
      description: submission.description,
      year: submission.year?.toString(),
      condition: submission.condition as EAssetCondition,
      value: submission.value,
      pricePerUnit: submission.pricePerUnit,
      farmId: props.asset?.farm?.id
        ? parseInt(props.asset.farm.id)
        : props.farmId,
      capacity: submission.capacity,
      model: submission.model,
      make: submission.make,
      assetType: submission.assetType,
      assetListId: parseInt(submission.assetListId!),
      applicationId: props.applicationId,
    })
      .then(() => {
        setHasSuccessfullyUpdated(true);
      })
      .catch((err) => {
        alert('Failed to update asset at the moment. Please try again later');
        console.error('Failed to update asset', err);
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
                  ? 'Asset added successfully'
                  : 'Asset updated successfully'}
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

  if (!allAssets.length) {
    return (
      <Box margin={2}>
        <Skeleton variant="text" height={100} />
      </Box>
    );
  }

  return (
    <FdFarmAssetForm
      asset={props.asset}
      allAssets={allAssets}
      isLoading={isLoading}
      submitButtonTitle={isAdding ? 'Add' : 'Update'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
      readonly={!canWrite}
    />
  );
};

export default AddOrUpdateFdAsset;
