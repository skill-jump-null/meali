import React from 'react';
import clsx from 'clsx';
import Input from '../atoms/Input';
import Button from '../atoms/Button';

export interface InputButtonProps {
  // Input props
  inputVariant?: 'defaultText' | 'checkboxRadio';
  inputPlaceholder?: string;
  type?: string;
  inputClassName?: string;
  value?: string;
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // Button props
  buttonVariant?: 'default' | 'filled';
  buttonSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  buttonWeight?: 'regular' | 'medium' | 'semibold' | 'bold';
  buttonChildren?: React.ReactNode;
  buttonClassName?: string;
  onButtonClick?: () => void;
  // Common props
  className?: string;
}

const baseStyles = 'flex items-center justify-center gap-2';

const InputButton: React.FC<InputButtonProps> = ({
  // Input props
  inputVariant = 'defaultText',
  inputPlaceholder = 'Enter text...',
  type = 'text',
  inputClassName,
  value,
  checked,
  onChange,
  // Button props
  buttonVariant = 'default',
  buttonSize = 'md',
  buttonWeight = 'medium',
  buttonChildren = 'Submit',
  buttonClassName,
  onButtonClick,
  // InputButton props
  className,
}) => {
  return (
    <div className={clsx(baseStyles, className)}>
      <Input
        inputVariant={inputVariant}
        inputPlaceholder={inputPlaceholder}
        type={type}
        className={inputClassName}
        value={value}
        checked={checked}
        onChange={onChange}
      />
      <Button
        buttonVariant={buttonVariant}
        buttonSize={buttonSize}
        buttonWeight={buttonWeight}
        className={buttonClassName}
        onClick={onButtonClick}
      >
        {buttonChildren}
      </Button>
    </div>
  );
};

export default InputButton;
