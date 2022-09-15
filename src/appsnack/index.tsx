import React, {useState, useEffect} from 'react';
import SnackContext, {snackState} from './context';
import SnackView from './components/SnackView';
import {TSnackContextState, TSnackData} from './models';

const SnackProvider = (props: {children: any}) => {
  const [value, setValue] = useState<TSnackContextState>(snackState);
  const [snackVisible, setSnackVisible] = useState<boolean>(false);
  const [snackData, setSnackData] = useState<TSnackData>({});
  const doShowSnack = (data: TSnackData) => {
    setSnackVisible(true);
    setSnackData(data);
    setValue((state) => {
      return {...state};
    });
  };
  useEffect(() => {
    setValue((state) => {
      return {...state, doShowSnack};
    });
  }, []);
  useEffect(() => {
    setValue((state) => {
      return {...state, snackVisible};
    });
  }, [snackVisible]);
  return (
    <SnackContext.Provider value={value}>
      <SnackView
        visible={snackVisible}
        data={snackData}
        onSetVisible={() => setSnackVisible(false)}
      />
      {props.children}
    </SnackContext.Provider>
  );
};
export default SnackProvider;
