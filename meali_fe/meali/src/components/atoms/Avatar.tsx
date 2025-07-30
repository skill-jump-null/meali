import React from 'react';
import clsx from 'clsx';

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  name?: string;
  src?: string;
  alt?: string;
  className?: string;
}

const baseStyles = 'w-[50px] h-[50px] rounded-full object-cover';

const Avatar: React.FC<AvatarProps> = ({ src, alt = 'Avatar', className, name, ...props }) => {
  if (!src) {
    return (
      <div className={clsx(baseStyles, 'bg-tertiary flex items-center justify-center', className)}>
        <span className="text-primary font-medium text-sm">{name}</span>
      </div>
    );
  }

  return <img src={src} alt={alt} className={clsx(baseStyles, className)} {...props} />;
};

export default Avatar;
