import React from 'react';
import clsx from 'clsx';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  avatarName?: string;
  avatarSrc?: string;
  avatarAlt?: string;
  avatarSize?: AvatarSize;
  className?: string;
}

const sizeStyles: Record<AvatarSize, string> = {
  sm: 'w-[30px] h-[30px]',
  md: 'w-[50px] h-[50px]', // 기본값
  lg: 'w-[80px] h-[80px]',
};

const textSizeStyles: Record<AvatarSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

const baseStyles = 'rounded-full object-cover';

const Avatar: React.FC<AvatarProps> = ({
  avatarName,
  avatarSrc,
  avatarAlt = 'Avatar',
  avatarSize = 'md',
  className,
  ...props
}) => {
  const sizeClass = sizeStyles[avatarSize];
  const textSizeClass = textSizeStyles[avatarSize];

  const [loadError, setLoadError] = React.useState(false);

  // src가 바뀌면 에러 상태 초기화
  React.useEffect(() => {
    setLoadError(false);
  }, [avatarSrc]);

  if (!avatarSrc || loadError) {
    return (
      <div
        className={clsx(
          baseStyles,
          sizeClass,
          'bg-tertiary flex items-center justify-center',
          className,
        )}
      >
        <span className={clsx('text-primary font-medium', textSizeClass)}>{avatarName}</span>
      </div>
    );
  }

  return (
    <img
      src={avatarSrc}
      alt={avatarAlt}
      className={clsx(baseStyles, sizeClass, className)}
      onError={() => setLoadError(true)}
      {...props}
    />
  );
};

export default Avatar;
