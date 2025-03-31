import React, { useEffect, useState } from 'react';
import { Button } from '@material-ui/core';
import { Skeleton } from '@material-ui/lab';
// import { Route } from 'react-router-dom'; // No longer needed if we're not routing directly here
import { reduxSetCreateProgram, reduxToggleSidePanel } from 'appredux/actions';
import NavigationService from 'services/NavigationService';
// import CheckIcon from 'components/CheckIcon/CheckIcon'; // Remove if not used
import { ProgramForm } from 'components/ProgramForm/ProgramForm';
import { IFarmInputProgramInput, IProduce, ISupplierUserProfile } from 'constants/interfaces';
import { PROGRAM_TYPES } from 'constants/index';
import { apiGetProduce } from 'constants/Api';

export default function AddOrUpdateProgram(props: {
  user: ISupplierUserProfile;
  program?: IFarmInputProgramInput;
}) {
  const [program] = useState<IFarmInputProgramInput | undefined>(props.program);
  const [isLoading] = useState(false);
  const [isLoadingProduce, setIsLoadingProduce] = useState(false);
  const [allProduce, setAllProduce] = useState<IProduce[]>([]);
  const [programTypes] = useState<string[]>(PROGRAM_TYPES);

  const isAdding = !props.program;

  useEffect(() => {
    setIsLoadingProduce(true);
    apiGetProduce()
      .then(setAllProduce)
      .catch((err) => {
        alert('Failed to load produce at the moment. Please try again later');
        console.error('Failed to load produce', err);
      })
      .finally(() => setIsLoadingProduce(false));
  }, []);

  const onSubmitProgram = (submission: IFarmInputProgramInput) => {
    // 1. Save the program in Redux
    reduxSetCreateProgram(submission);
    // 2. Close the side panel
    reduxToggleSidePanel(false, null);
    // 3. Navigate to /programs/create so the user sees the full ProgramCreate page in the main layout
    NavigationService.navigate('programs/create');
    return;
  };

  const handleAIClick = () => {
    alert('AI Auto Create button clicked!');
  };

  const LoadingForm = () => (
    <div className="form">
      <Skeleton variant={'rect'} height={600} />
    </div>
  );

  if (isLoading) return <LoadingForm />;

  return (
    <ProgramForm
      program={program || {}} // If no program exists, pass an empty object to handle adding a new program
      isLoading={isLoading}
      isLoadingProduce={isLoadingProduce}
      allProduce={allProduce}
      isLoadingProgramTypes={false}
      programTypes={programTypes}
      submitButtonTitle={isAdding ? 'Add Program' : 'Update Program'}
      onSubmit={onSubmitProgram}
      cancelButtonTitle="Cancel"
      onCancel={() => reduxToggleSidePanel(false, null)}
      handleAIClick={handleAIClick} // Passing the AI button handler
    />
  );
}
