import React from 'react';
import clsx from 'clsx';
import Icon, { IconName } from './Icon';

export type TabVariant = 'default' | 'filled';

export interface TabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  variant?: TabVariant;
  className?: string;
}

const baseStyles =
  'inline-flex items-center justify-center rounded-t-md font-medium text-lg px-3 py-1';

const variantStyles: Record<TabVariant, string> = {
  default:
    'bg-white border border-b-0 border-primary text-primary focus:bg-primary focus:text-white hover:bg-tertiary hover:border-tertiary',
  filled:
    'bg-secondary border border-b-0 border-secondary text-white hover:bg-secondaryDark hover:border-secondaryDark',
};

const Tab: React.FC<TabProps> = ({ icon, variant = 'default', className, children, ...props }) => {
  return (
    <button className={clsx(baseStyles, variantStyles[variant], className)} {...props}>
      {icon && <Icon name={icon} size="md" className="mr-2" />}
      {children}
    </button>
  );
};

export default Tab;
