import React, {useMemo, useState} from 'react';
import {
  IFdFinancialPerformance,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {
  FdFinancialHistoryForm,
  FinancialSubmission,
} from 'components/applications/FdFinancialHistoryForm';
import {apiUpdateFdFinancialPerformance} from 'constants/Api';
import {Route} from 'react-router-dom';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Button} from '@material-ui/core';

const AddOrUpdateFdFinancialHistory = (props: {
  user: ISupplierUserProfile;
  allHistory: IFdFinancialPerformance[];
  applicationId: number;
  companyId: number;
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);

  const handleCancel = () => {
    reduxToggleSidePanel(false, null);
  };

  const handleSubmit = (submission: Partial<FinancialSubmission>[]) => {
    setIsLoading(true);
    Promise.all(
      submission.map((item) => {
        return apiUpdateFdFinancialPerformance({
          year: item.year!,
          revenue: item.revenue!,
          expenses: item.expenses!,
          profit: item.profit!,
          companyId: props.companyId,
          applicationId: props.applicationId,
        });
      }),
    )
      .then(() => setHasSuccessfullyUpdated(true))
      .catch((err) => {
        alert(
          'Failed to update financial history at the moment. Please try again later',
        );
        console.error('Failed to update financial history', err);
      })
      .finally(() => setIsLoading(false));
  };

  const canWrite = true;

  const formData = useMemo(() => {
    const formData: Partial<IFdFinancialPerformance>[] = [];
    const prevYears = [2024, 2023, 2022];
    for (const prevYear of prevYears) {
      const existing = props.allHistory.find((item) => item.year === prevYear);
      if (existing)
        formData.push({
          id: existing.id,
          year: existing.year,
          revenue: existing.revenue,
          expenses: existing.expenses,
          profit: existing.profit,
        });
      else formData.push({year: prevYear});
    }
    return formData;
  }, [props.allHistory]);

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
                {'Financial history updated successfully'}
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
    <FdFinancialHistoryForm
      defaultValues={formData}
      isLoading={isLoading}
      submitButtonTitle={'Update'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
      readonly={!canWrite}
    />
  );
};

export default AddOrUpdateFdFinancialHistory;
