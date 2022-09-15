import React from 'react';
export type TSnackContextState = {
  snackVisible: boolean;
  doShowSnack: (data: TSnackData) => any;
};

export type TSnackData = {
  message?: string;
  component?: React.Component;
  seconds?: number;
};
