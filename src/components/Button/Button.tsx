import React from 'react';
import Loader from 'components/Loader/Loader';

type ButtonProps = {
  children?: any;
  title?: string;
  loading?: boolean;
  disabled?: boolean;
  secondary?: boolean;
  width?: string;
  height?: string;
  innerClass?: string;
  outerClass?: string;
  onClick?: () => any;
};

export default class Button extends React.Component<ButtonProps> {
  render() {
    const {
      title,
      loading,
      width,
      height,
      onClick,
      secondary,
      disabled,
      innerClass,
      outerClass,
    } = this.props;
    return (
      <div
        className={`khula-button pointer${
          secondary ? ' secondary' : ' primary'
        }${disabled ? ' disabled' : ' active'} ripple ${
          outerClass ? outerClass : ''
        }`}
        onClick={() => (onClick ? !disabled && onClick() : null)}
        style={{
          width: width ? width : '155px',
          height: height ? height : '35px',
        }}
      >
        {loading ? (
          <Loader secondary={!secondary} white={secondary} />
        ) : (
          <div className={`btn-title ${innerClass ? innerClass : ''}`}>
            {title}
          </div>
        )}
      </div>
    );
  }
}
