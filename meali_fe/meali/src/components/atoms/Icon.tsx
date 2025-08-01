import React from 'react';
import clsx from 'clsx';
import * as HeroIcons from '@heroicons/react/24/outline';

export type IconName = keyof typeof HeroIcons;
export type IconSize = 'sm' | 'md' | 'lg';
export type IconWeight = 'light' | 'normal' | 'bold';

export interface IconProps {
  iconName: IconName;
  iconSize?: IconSize;
  iconWeight?: IconWeight;
  className?: string;
}

const sizeStyles: Record<IconSize, string> = {
  sm: 'w-[20px] h-[20px]',
  md: 'w-[24px] h-[24px]', // 디폴트
  lg: 'w-[30px] h-[30px]',
};

const weightStyles: Record<IconWeight, string> = {
  light: 'stroke-1.5',
  normal: 'stroke-2', // 디폴트
  bold: 'stroke-3',
};

const Icon: React.FC<IconProps> = ({
  iconName,
  iconSize = 'md',
  iconWeight = 'normal',
  className,
}) => {
  const IconComponent = HeroIcons[iconName] as React.ComponentType<{ className?: string }>;

  if (!IconComponent) {
    return null;
  }

  return (
    <IconComponent className={clsx(sizeStyles[iconSize], weightStyles[iconWeight], className)} />
  );
};

export default Icon;
