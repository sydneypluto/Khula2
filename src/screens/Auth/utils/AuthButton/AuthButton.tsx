import React, {CSSProperties} from 'react';
import {Loader} from 'components/index';

type AuthButtonProps = {
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  style?: CSSProperties;
  title: string;
  onClick: () => any;
};
export default class AuthButton extends React.Component<AuthButtonProps> {
  render() {
    const {
      disabled,
      title,
      onClick,
      className,
      loading,
      style = {},
    } = this.props;
    return (
      <div
        className={`auth-button${disabled ? ' disabled' : ' enabled'}${
          className ? `${className}` : ''
        }`}
        style={style}
        onClick={() => (onClick ? onClick() : null)}
      >
        {loading ? (
          <Loader secondary={!disabled} white={disabled} />
        ) : (
          <span>{title}</span>
        )}
      </div>
    );
  }
}
