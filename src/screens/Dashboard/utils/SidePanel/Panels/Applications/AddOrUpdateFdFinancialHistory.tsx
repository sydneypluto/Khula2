import React, {useMemo, useState} from 'react';
import {
  IFdFinancialPerformance,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {FdFinancialHistoryForm} from 'components/applications/FdFinancialHistoryForm';

const AddOrUpdateFdFinancialHistory = (props: {
  user: ISupplierUserProfile;
  allHistory: IFdFinancialPerformance[];
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleCancel = () => {
    reduxToggleSidePanel(false, null);
  };

  const handleSubmit = (submission: Partial<IFdFinancialPerformance>[]) => {
    setIsLoading(true);
    // Mock save function with a timeout
    new Promise<void>((resolve) => setTimeout(resolve, 1000))
      .then(() => {
        console.log('Saved financial history:', submission);
        reduxToggleSidePanel(false, null);
      })
      .catch((err) => {
        console.error('Failed to save financial history', err);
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
