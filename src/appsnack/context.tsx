import {createContext, useContext} from 'react';
import {TSnackContextState} from './models';

export const snackState: TSnackContextState = {
  snackVisible: false,
  doShowSnack: () => console.log(''),
};

const SnackContext = createContext(snackState);

export const useSnackContext = (): TSnackContextState =>
  useContext(SnackContext);
export default SnackContext;
