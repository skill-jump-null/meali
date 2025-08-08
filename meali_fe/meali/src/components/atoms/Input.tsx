import React from 'react';
import clsx from 'clsx';

export type InputVariant = 'defaultText' | 'checkboxRadio';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  inputVariant?: InputVariant;
  inputPlaceholder?: string;
  type?: string;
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

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      inputVariant = 'defaultText',
      inputPlaceholder = 'default placeholder',
      type = 'text',
      className,
      ...props
    },
    ref,
  ) => {
    const isDisabled = props.disabled;

    return (
      <input
        ref={ref}
        type={type}
        className={clsx(
          baseStyles,
          variantStyles[inputVariant],
          isDisabled && 'bg-gray text-text-primary cursor-not-allowed focus:ring-0 opacity-100',
          className,
        )}
        {...props}
        placeholder={inputPlaceholder}
        autoComplete={type === 'password' ? 'current-password' : type === 'email' ? 'email' : 'off'}
      />
    );
  },
);

Input.displayName = 'Input';

export default Input;
