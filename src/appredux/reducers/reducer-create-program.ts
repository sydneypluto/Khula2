import {
  ADD_CREATE_PROGRAM_LINE,
  CLEAR_CREATE_PROGRAM,
  MOVE_CREATE_PROGRAM_LINE_DOWN,
  MOVE_CREATE_PROGRAM_LINE_UP,
  REMOVE_CREATE_PROGRAM_LINE,
  SET_CREATE_PROGRAM_PROGRAM,
  UPDATE_CREATE_PROGRAM_LINE,
} from '../actionTypes';
import {
  IFarmInputProgramInput,
  IFarmInputProgramLineInput,
} from 'constants/interfaces';

export type CreateProgramState = {
  program?: IFarmInputProgramInput;
  lines?: IFarmInputProgramLineInput[];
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

    case ADD_CREATE_PROGRAM_LINE: {
      return {...state, lines: [...(state.lines || []), action.payload]};
    }

    case UPDATE_CREATE_PROGRAM_LINE: {
      const newLines = [...(state.lines || [])];
      newLines[action.payload.index] = {
        ...newLines[action.payload.index],
        ...action.payload.data,
      };
      return {...state, lines: newLines};
    }

    case REMOVE_CREATE_PROGRAM_LINE: {
      const newLines = (state.lines || []).filter(
        (line, index) => index !== action.payload.index,
      );
      return {...state, lines: newLines};
    }

    case MOVE_CREATE_PROGRAM_LINE_UP: {
      const index = action.payload.index;
      const oldLines = [...(state.lines || [])];

      if (index < 1 || index >= oldLines.length) return state;

      const a = oldLines[index - 1];
      const b = oldLines[index];

      const newLines = [...oldLines];
      newLines[index - 1] = b;
      newLines[index] = a;

      return {...state, lines: newLines};
    }

    case MOVE_CREATE_PROGRAM_LINE_DOWN: {
      const index = action.payload.index;
      const oldLines = [...(state.lines || [])];

      if (index < 0 || index >= oldLines.length - 1) return state;

      const a = oldLines[index];
      const b = oldLines[index + 1];

      const newLines = [...oldLines];
      newLines[index] = b;
      newLines[index + 1] = a;

      return {...state, lines: newLines};
    }

    default:
      return state;
  }
}
