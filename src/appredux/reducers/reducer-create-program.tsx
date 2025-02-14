import {CLEAR_CREATE_PROGRAM, SET_CREATE_PROGRAM_PROGRAM} from '../actionTypes';
import {IFarmInputProgramInput} from 'constants/interfaces';

export type CreateProgramState = {
  program?: IFarmInputProgramInput;
};

const initialState: CreateProgramState = {};

export default function (
  state = initialState,
  action: {type: string; payload: any},
) {
  switch (action.type) {
    case CLEAR_CREATE_PROGRAM: {
      return {};
    }

    case SET_CREATE_PROGRAM_PROGRAM: {
      return {...state, program: action.payload};
    }

    default:
      return state;
  }
}
