import React from 'react';
import clsx from 'clsx';

export type ButtonVariant = 'default' | 'filled';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ButtonWeight = 'regular' | 'medium' | 'semibold' | 'bold';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  weight?: ButtonWeight;
  className?: string;
}

const baseStyles =
  [
    'inline-flex items-center justify-center rounded-md',
    'transition-transform duration-150 ease-in-out',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'hover:-translate-y-[2px] hover:shadow-lg',
    'active:translate-y-0 active:shadow',
  ].join(' ');

const variantStyles: Record<ButtonVariant, string> = {
  default:
    'bg-white border border-primary text-primary hover:bg-tertiary hover:border-tertiary',
  filled:
    'bg-primary hover:bg-gray-300 text-white hover:bg-primaryDark hover:border-primaryDark',
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'px-2.5 text-sm',
  sm: 'px-4   text-sm   py-1',
  md: 'px-10  text-base py-1.5',
  lg: 'px-16  text-lg   py-2',
  xl: 'px-20  text-xl   py-3'
};

const weightStyles: Record<ButtonWeight, string> = {
  regular:  'font-normal',
  medium:   'font-medium',
  semibold: 'font-semibold',
  bold:     'font-bold',
};

const Button: React.FC<ButtonProps> = ({
  variant = 'default',
  size =    'md',
  weight =  'medium',
  className,
  children,
  ...props
}) => {
  return (
    <button
      className={clsx(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        weightStyles[weight],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
