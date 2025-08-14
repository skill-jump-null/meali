import React, { forwardRef } from 'react';
import clsx from 'clsx';

export type TextareaVariant = 'default' | 'error';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  textareaVariant?: TextareaVariant;
  className?: string;
}

const baseStyles = [
  'w-full rounded-md border bg-white transition-colors duration-200 outline-none resize-vertical',
  'placeholder:text-text-secondary px-4 py-3 text-base min-h-[120px]',
].join(' ');

const variantStyles: Record<TextareaVariant, string> = {
  default: 'border-stroke focus:border-primary focus:ring-1 focus:ring-primary',
  error: 'border-red focus:border-red focus:ring-1 focus:ring-red',
};

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ textareaVariant = 'default', className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={clsx(baseStyles, variantStyles[textareaVariant], className)}
        {...props}
      />
    );
  },
);

Textarea.displayName = 'Textarea';

export default Textarea;
