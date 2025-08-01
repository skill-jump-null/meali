import React from 'react';
import clsx from 'clsx';

export type LabelWeight = 'regular' | 'medium';

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  labelWeight?: LabelWeight;
  className?: string;
  children: React.ReactNode;
}

const baseStyles = 'text-[16px] text-dark';
const weightStyles: Record<LabelWeight, string> = {
  regular: 'font-regular',
  medium: 'font-medium',
};

const Label: React.FC<LabelProps> = ({
  labelWeight = 'regular',
  className,
  children,
  ...props
}) => {
  return (
    <label className={clsx(baseStyles, weightStyles[labelWeight], className)} {...props}>
      {children}
    </label>
  );
};

export default Label;
