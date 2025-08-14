import React, { forwardRef } from 'react';
import clsx from 'clsx';
import Label, { LabelWeight } from '../atoms/Label';
import Textarea, { TextareaVariant } from '../atoms/Textarea';
import Text, { TextVariant } from '../atoms/Text';

export interface TextareaFieldProps {
  labelText?: string;
  labelWeight?: LabelWeight;
  textareaVariant?: TextareaVariant;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
  textVariant?: TextVariant;
  isRequired?: boolean;
  className?: string;
  textareaProps?: React.TextareaHTMLAttributes<HTMLTextAreaElement>;
}

const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  (
    {
      labelText,
      labelWeight = 'medium',
      textareaVariant = 'default',
      placeholder = '',
      helperText,
      errorText,
      textVariant = 'caption',
      isRequired = false,
      className,
      textareaProps,
    },
    ref,
  ) => {
    const hasError = !!errorText;

    return (
      <div className={clsx('flex flex-col gap-2', className)}>
        {/* 라벨 영역 */}
        {labelText && (
          <Label labelWeight={labelWeight} htmlFor={textareaProps?.id}>
            {labelText}
            {isRequired && <span className="text-red ml-1">*</span>}
          </Label>
        )}

        {/* 텍스트에어리어 영역 */}
        <Textarea
          ref={ref}
          textareaVariant={hasError ? 'error' : textareaVariant}
          placeholder={placeholder}
          {...textareaProps}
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
  },
);

TextareaField.displayName = 'TextareaField';

export default TextareaField;
