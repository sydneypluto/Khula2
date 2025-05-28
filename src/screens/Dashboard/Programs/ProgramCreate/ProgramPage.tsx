// screens/Dashboard/Programs/ProgramPage.tsx
import React, {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import {useDispatch, useSelector} from 'react-redux';
import {apiGetInputProgram} from 'constants/Api';

import {
  reduxClearCreateProgram, // already exists in actions.ts
  reduxSetCreateProgram, // already exists in actions.ts
} from 'appredux/actions';

import ProgramCreate from './ProgramCreate';
import {RootState} from 'appredux/reducers';

import {
  IFarmInputProgram, // full API shape
  IFarmInputProgramInput, // draft/input shape
  IFarmInputProgramLineInput,
} from 'constants/interfaces';

/* ---------- helper: convert API shape → input shape ---------- */
function toInputShape(prog: IFarmInputProgram): IFarmInputProgramInput {
  const convertedLines: IFarmInputProgramLineInput[] = (prog.lines || []).map(
    (line) => ({
      ...line,
      // API returns string; input shape expects number
      applicationTypePerHectare: Number(line.applicationTypePerHectare) || 0,
    }),
  );

  return {
    ...prog,
    lines: convertedLines,
  };
}

export default function ProgramPage() {
  const {id} = useParams<{id?: string}>();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState<boolean>(!!id);

  /* ----- Redux slices ProgramCreate expects ----- */
  const user = useSelector((s: RootState) => s.user);
  const productState = useSelector((s: RootState) => s.products);
  const createProgramState = useSelector((s: RootState) => s.createProgram);

  /* ----- fetch / reset logic ----- */
  useEffect(() => {
    if (!id) {
      // CREATE MODE → blank draft
      dispatch(reduxClearCreateProgram());
      return;
    }

    // VIEW / EDIT MODE → fetch single program
    setLoading(true);
    apiGetInputProgram(id)
      .then((prog) => dispatch(reduxSetCreateProgram(toInputShape(prog))))
      .finally(() => setLoading(false));
  }, [id, dispatch]);

  if (loading) {
    return <p style={{padding: 24}}>Loading program…</p>;
  }

  /* ----- render presentational component ----- */
  return (
    <ProgramCreate
      user={user}
      productState={productState}
      createProgramState={createProgramState}
    />
  );
}
