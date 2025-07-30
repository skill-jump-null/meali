import React from 'react';
import clsx from 'clsx';

export type InputVariant = 'defaultText' | 'checkboxRadio';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  inputVariant?: InputVariant;
  inputPlaceholder?: string;
  inputType?: string;
  className?: string;
}

const baseStyles = [
  'rounded-md border border-stroke placeholder-stroke',
  'focus:outline-none focus:ring-1',
].join(' ');

const variantStyles: Record<InputVariant, string> = {
  defaultText: 'focus:ring-primary',
  checkboxRadio: ['h-5 w-5 border-primary text-primary', 'focus:ring-primary'].join(' '),
};

const Input: React.FC<InputProps> = ({
  inputVariant = 'defaultText',
  inputPlaceholder = 'default placeholder',
  inputType = 'text',
  className,
  ...props
}) => (
  <input
    type={inputType}
    placeholder={inputPlaceholder}
    className={clsx(baseStyles, variantStyles[inputVariant], className)}
    {...props}
  />
);

export default Input;
