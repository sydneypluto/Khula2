import React, {useEffect} from 'react';
import {TSnackData} from 'appsnack/models';

type SnackViewProps = {
  visible: boolean;
  data: TSnackData;
  onSetVisible: () => any;
};

const SnackView = (props: SnackViewProps) => {
  useEffect(() => {
    if (props.visible) {
      setTimeout(() => props.onSetVisible(), props?.data?.seconds ?? 1500);
    }
  }, [props.visible]);
  return (
    <div className="snack-view-container">
      <div className="snack-view-item" onClick={() => props.onSetVisible()}>
        {props?.data?.message}
      </div>
    </div>
  );
};

export default SnackView;
