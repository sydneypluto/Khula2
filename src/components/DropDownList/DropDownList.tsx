import React, {
  useState,
  useRef,
  useImperativeHandle,
  useEffect,
  forwardRef,
} from 'react';

type DropDownListProps = {
  children?: any;
  className?: string;
  /**
   * Object representing animation settings
   */
  parentContainerId?: string;
  onToggleList?: () => any;
  onOpenClose?: (isOpen?: boolean) => any;
};
const DropDownList = forwardRef((props: DropDownListProps, ref) => {
  const {children, className} = props;
  const [open, setOpen] = useState<boolean>(false);
  const containerRef: any = useRef(null);
  useImperativeHandle(ref, () => ({
    onToggleList,
    doCloseList,
  }));
  useEffect(() => props.onOpenClose?.(open), [open]);
  const listener = (event: any) => {
    const container: any = props.parentContainerId
      ? document.getElementById(props.parentContainerId)
      : containerRef?.current;
    if (!container || container?.contains(event.target)) {
      return;
    }
    document.removeEventListener('mousedown', listener);
    document.removeEventListener('touchstart', listener);
    setOpen(false);
  };
  const doCloseList = () => {
    onToggleList(false);
  };
  const onToggleList = (isOpen?: boolean) => {
    const shouldShow = isOpen ?? !open;
    setOpen(shouldShow);
    if (isOpen !== undefined) {
      if (props.onToggleList) {
        props.onToggleList();
      }
    }
    if (containerRef && containerRef?.current) {
      if (shouldShow) {
        document.addEventListener('mousedown', listener);
        document.addEventListener('touchstart', listener);
      }
    }
  };

  return (
    <div
      className={`dropdown-list-container${
        className ? ` ${className}` : ''
      } f-12${open ? '' : ' closed'}`}
      ref={containerRef}
    >
      {children}
    </div>
  );
});

DropDownList.displayName = 'DropDownList';

export default DropDownList;
