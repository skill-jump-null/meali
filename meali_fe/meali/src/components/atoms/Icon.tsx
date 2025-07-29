import React from 'react';
import clsx from 'clsx';
import * as HeroIcons from '@heroicons/react/24/outline';

export type IconSize = 'sm' | 'md' | 'lg';
export type IconName = keyof typeof HeroIcons;

export interface IconProps {
  name: IconName;
  size?: IconSize;
  className?: string;
}

const sizeStyles: Record<IconSize, string> = {
  sm: 'w-[20px] h-[20px]',
  md: 'w-[24px] h-[24px]',
  lg: 'w-[30px] h-[30px]',
};

const Icon: React.FC<IconProps> = ({ name, size = 'md', className }) => {
  const IconComponent = HeroIcons[name] as React.ComponentType<{ className?: string }>;

  if (!IconComponent) {
    return null;
  }

  return <IconComponent className={clsx(sizeStyles[size], className)} />;
};

export default Icon;
