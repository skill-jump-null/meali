import React from 'react';
import clsx from 'clsx';
import Icon, { IconName } from './Icon';

export type TabVariant = 'default' | 'filled' | 'special';

export interface TabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  iconName: IconName;
  tabVariant?: TabVariant;
  className?: string;
}

const baseStyles =
  'inline-flex items-center justify-center rounded-t-md font-medium text-lg px-3 py-1';

const variantStyles: Record<TabVariant, string> = {
  default:
    'bg-white border border-b-0 border-primary text-primary hover:bg-tertiary hover:border-tertiary',
  filled:
    'bg-primary border border-b-0 border-primary text-white hover:bg-primaryDark hover:border-primaryDark',
  special:
    'bg-secondary border border-b-0 border-secondary text-white hover:bg-secondaryDark hover:border-secondaryDark',
};

const Tab: React.FC<TabProps> = ({
  iconName,
  tabVariant = 'default',
  className,
  children,
  ...props
}) => {
  return (
    <button className={clsx(baseStyles, variantStyles[tabVariant], className)} {...props}>
      {iconName && <Icon iconName={iconName} iconSize="md" className="mr-2" />}
      {children}
    </button>
  );
};

export default Tab;
