import React from 'react';
import clsx from 'clsx';

export type InputVariant = 'defaultText' | 'checkboxRadio';
export type typeVariant = 'text' | 'email' | 'password' | 'tel' | 'search' | 'date' | 'radio' | 'file';
// export type placeholderVariant = 'text' | 'email' | 'password' | 'tel' | 'search' | 'date' | 'radio' | 'file';
// placeholder를 type 별로 나누느게 좋은 생각이 아닌 것 같음... 그냥 placeholder 속성으로 제어

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  type?: string;
  placeholder?: string;
  className?: string;
}

const baseStyles = [
  'rounded-md border border-stroke placeholder-stroke',
  'focus:outline-none focus:ring-1',
  // 'invalid:border-secondary invalid:text-secondary',
].join(' ');
  

const variantStyles: Record<InputVariant, string> = {
  defaultText : 'focus:ring-primary',
  // successText : 'border-primary focus:ring-primary',
  // errorText   : 'border-secondary focus:ring-secondary',
  checkboxRadio : [
    'h-5 w-5 border-primary text-primary',
    'focus:ring-primary',
  ].join(' ')
};


const Input: React.FC<InputProps> = ({
  variant = 'defaultText',
  type = 'text',
  placeholder = 'default placeholder',
  className,
  ...props
}) => (
  <input
    type={type}
    placeholder={placeholder}
    className={clsx(baseStyles, variantStyles[variant], className)}
    {...props}
  />
);

export default Input;
