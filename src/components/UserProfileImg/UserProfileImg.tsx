import NavigationService from 'constants/NavigationService';
import React, {useState, useEffect, CSSProperties} from 'react';

type UserProfileImgProps = {
  src: string | number | any;
  className?: string;
  size?: number;
  style?: CSSProperties;
};
const UserProfileImg = (props: UserProfileImgProps) => {
  const {size = 40, className, style} = props;
  const [src, setSrc] = useState(props.src ?? '');
  useEffect(() => {
    setSrc(props.src);
  }, [props.src]);
  const onError = () => setSrc('https://khula.co.za/images/user.png');
  return (
    <div
      className="f-10 pointer"
      style={{width: size, height: size, display: 'contents'}}
      onClick={() => NavigationService.navigate('/profile')}
    >
      <img
        alt="user-profile"
        {...{className}}
        src={src}
        onError={(e) => onError()}
        style={{
          ...style,
          borderRadius: '100%',
          objectFit: 'cover',
          width: size,
          height: size,
        }}
      />
    </div>
  );
};

export default UserProfileImg;
