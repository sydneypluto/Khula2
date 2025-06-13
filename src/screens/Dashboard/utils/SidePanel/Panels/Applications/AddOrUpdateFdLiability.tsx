import React, {useEffect, useState} from 'react';
import {
  ISupplierUserProfile,
  IGenericType,
  IFdLiability,
} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {apiGetFdLiabilities, apiUpsertFdLiability} from 'constants/Api';
import {Route} from 'react-router-dom';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Box, Button} from '@material-ui/core';
import {Skeleton} from '@material-ui/lab';
import {
  FdLiabilityForm,
  Submission,
} from 'components/applications/FdLiabilityForm';

const AddOrUpdateFdLiability = (props: {
  user: ISupplierUserProfile;
  liability?: IFdLiability;
  applicationId: number;
}) => {
  const [allLiabilities, setAllLiabilities] = useState<IGenericType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);

  const isAdding = !props.liability?.id;

  useEffect(() => {
    apiGetFdLiabilities()
      .then((liabilities) => setAllLiabilities(liabilities))
      .catch((err) => {
        alert('Failed to load liabilities. Please try again later.');
        console.error('Failed to load liabilities', err);
      });
  }, []);

  const handleCancel = () => {
    reduxToggleSidePanel(false, null);
  };

  const handleSubmit = (submission: Submission) => {
    setIsLoading(true);
    apiUpsertFdLiability({
      id: props.liability?.id ? parseInt(props.liability?.id) : undefined,
      creditLimitAmount: submission.creditLimitAmount,
      currentBalanceLimit: submission.currentBalanceLimit,
      monthlyInstallmentAmount: submission.monthlyInstallmentAmount,
      inArrears: submission.inArrears,
      liabilityAccountTypeId: submission.liabilityAccountTypeId,
      lender: submission.lender,
      applicationId: props.applicationId,
    })
      .then(() => {
        setHasSuccessfullyUpdated(true);
      })
      .catch((err) => {
        alert(
          'Failed to update liability at the moment. Please try again later',
        );
        console.error('Failed to update liability', err);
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
                  ? 'Liability added successfully'
                  : 'Liability updated successfully'}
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

  if (!allLiabilities.length) {
    return (
      <Box margin={2}>
        <Skeleton variant="text" height={100} />
      </Box>
    );
  }

  return (
    <FdLiabilityForm
      liability={props.liability}
      allLiabilities={allLiabilities}
      isLoading={isLoading}
      submitButtonTitle={isAdding ? 'Add' : 'Update'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
      readonly={!canWrite}
    />
  );
};

export default AddOrUpdateFdLiability;
