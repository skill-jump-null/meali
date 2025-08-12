import React from 'react';
import clsx from 'clsx';

export type ButtonVariant = 'default' | 'filled' | 'ghost' | 'orange' | 'outline';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ButtonWeight = 'regular' | 'medium' | 'semibold' | 'bold';
export type ButtonJustify = 'center' | 'start' | 'end';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  buttonVariant?: ButtonVariant;
  buttonSize?: ButtonSize;
  buttonWeight?: ButtonWeight;
  buttonJustify?: ButtonJustify;
  className?: string;
}

const baseStyles = 'inline-flex items-center rounded-md transition-colors duration-200';

const variantStyles: Record<ButtonVariant, string> = {
  default: 'bg-white border border-primary text-primary hover:bg-tertiary hover:border-transparent',
  filled: 'bg-primary text-white hover:bg-primaryDark',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray border-0',
  orange: 'bg-secondary text-white hover:bg-secondaryDark',
  outline: 'bg-transparent border border-secondary text-secondary hover:bg-secondary-100',
};

const justifyStyles: Record<ButtonJustify, string> = {
  center: 'justify-center',
  start: 'justify-start',
  end: 'justify-end',
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'px-2.5 text-sm',
  sm: 'px-4   text-sm   py-1',
  md: 'px-10  text-base py-1.5',
  lg: 'px-16  text-lg   py-2',
  xl: 'px-20  text-xl   py-3',
};

const weightStyles: Record<ButtonWeight, string> = {
  regular: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
};

const Button: React.FC<ButtonProps> = ({
  buttonVariant: variant = 'default',
  buttonSize: size = 'md',
  buttonWeight: weight = 'medium',
  buttonJustify: justify = 'center',
  children,
  className,
  ...props
}) => {
  return (
    <button
      className={clsx(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        weightStyles[weight],
        justifyStyles[justify],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
