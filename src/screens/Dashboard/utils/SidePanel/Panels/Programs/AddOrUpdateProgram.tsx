import React, {useEffect, useState} from 'react';
import {Button} from '@material-ui/core';
import {reduxSetCreateProgram, reduxToggleSidePanel} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {
  IFarmInputProgramInput,
  IProduce,
  ISupplierUserProfile,
} from 'constants/interfaces';

import {Skeleton} from '@material-ui/lab';
import {PROGRAM_TYPES} from 'constants/index';
import {ProgramForm} from 'components/ProgramForm/ProgramForm';
import {apiGetProduce} from 'constants/Api';

export default function AddOrUpdateProgram(props: {
  user: ISupplierUserProfile;
  program?: IFarmInputProgramInput;
}) {
  const [program] = useState<IFarmInputProgramInput | undefined>(props.program);
  const [isLoadingProgramDetail] = useState(false);

  const [isLoading] = useState(false);
  const [hasSuccessfullyUpdated] = useState(false);
  const [isLoadingProduce, setIsLoadingProduce] = useState(false);
  const [allProduce, setAllProduce] = useState<IProduce[]>([]);
  const [isLoadingProgramTypes] = useState(false);
  const [programTypes] = useState<string[]>(PROGRAM_TYPES);

  const isAdding = !props.program;

  // useEffect(() => {
  //   if (!props.program?.id) return;
  //   setIsLoadingProgramDetail(true);
  //   apiGetInputProgram(props.program.id.toString())
  //     .then(setProgram)
  //     .catch((err) => {
  //       alert('Failed to load program at the moment. Please try again later');
  //       console.error('Failed to load program detail', err);
  //     })
  //     .finally(() => setIsLoadingProgramDetail(false));
  // }, [props.program?.id]);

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
    reduxSetCreateProgram(submission);
    reduxToggleSidePanel(false, null);
    return;
  };

  if (hasSuccessfullyUpdated) {
    return (
      <Route
        render={({history}) => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">
                {isAdding
                  ? 'Program added successfully'
                  : 'Program updated successfully'}
              </div>
            </div>
            <div className="btn-container">
              <Button
                className="primary-btn"
                type="submit"
                variant="outlined"
                color="primary"
                disabled={isLoading}
                onClick={() => reduxToggleSidePanel(false, null)}
              >
                View Programs
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  const LoadingForm = () => (
    <div className="form">
      <Skeleton variant={'rect'} height={600} />
    </div>
  );

  if (isLoadingProgramDetail) return <LoadingForm />;

  return (
    <ProgramForm
      program={program}
      isLoading={isLoading}
      isLoadingProduce={isLoadingProduce}
      allProduce={allProduce}
      isLoadingProgramTypes={isLoadingProgramTypes}
      programTypes={programTypes}
      submitButtonTitle={isAdding ? 'Add' : 'Update'}
      onSubmit={onSubmitProgram}
      cancelButtonTitle={'Cancel'}
      onCancel={() => reduxToggleSidePanel(false)}
      readonly={false}
    />
  );
}
