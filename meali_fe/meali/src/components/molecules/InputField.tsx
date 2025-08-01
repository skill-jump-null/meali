import React from 'react';
import clsx from 'clsx';
import Label, { LabelWeight } from '../atoms/Label';
import Input, { InputVariant } from '../atoms/Input';
import { Text, TextVariant } from '../atoms/Text';

export interface InputFieldProps {
  labelText?: string;
  labelWeight?: LabelWeight;
  inputVariant?: InputVariant;
  inputPlaceholder?: string;
  inputType?: string;
  helperText?: string;
  errorText?: string;
  textVariant?: TextVariant;
  isRequired?: boolean;
  className?: string;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}

const InputField: React.FC<InputFieldProps> = ({
  labelText,
  labelWeight = 'medium',
  inputVariant = 'defaultText',
  inputPlaceholder = '',
  inputType = 'text',
  helperText,
  errorText,
  textVariant = 'caption',
  isRequired = false,
  className,
  inputProps,
}) => {
  const hasError = errorText;

  return (
    <div className={clsx('flex flex-col gap-2', className)}>
      {/* 라벨 영역 */}
      {labelText && (
        <Label labelWeight={labelWeight} htmlFor={inputProps?.id}>
          {labelText}
          {isRequired && <span className="text-red ml-1">*</span>}
        </Label>
      )}

      {/* 인풋 영역 */}
      <Input
        inputVariant={inputVariant}
        inputPlaceholder={inputPlaceholder}
        type={inputType}
        className={clsx('px-3 py-2', hasError && 'border-red focus:ring-red')}
        {...inputProps}
      />

      {/* 하단 메시지 (에러 또는 도움말) */}
      {(errorText || helperText) && (
        <Text
          textVariant={textVariant}
          className={clsx(hasError ? 'text-red' : 'text-text-secondary')}
        >
          {errorText || helperText}
        </Text>
      )}
    </div>
  );
};

export default InputField;
