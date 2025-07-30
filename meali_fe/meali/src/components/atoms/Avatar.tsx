import React from 'react';
import clsx from 'clsx';

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  avatarName?: string;
  avatarSrc?: string;
  avatarAlt?: string;
  className?: string;
}

const baseStyles = 'w-[50px] h-[50px] rounded-full object-cover';

const Avatar: React.FC<AvatarProps> = ({
  avatarName,
  avatarSrc,
  avatarAlt = 'Avatar',
  className,
  ...props
}) => {
  if (!avatarSrc) {
    return (
      <div className={clsx(baseStyles, 'bg-tertiary flex items-center justify-center', className)}>
        <span className="text-primary font-medium text-sm">{avatarName}</span>
      </div>
    );
  }

  return <img src={avatarSrc} alt={avatarAlt} className={clsx(baseStyles, className)} {...props} />;
};

export default Avatar;
