import React from 'react';
import clsx from 'clsx';

// Text 스타일 Variant 타입 정의
export type TextVariant =
  | 'heading1'
  | 'heading4'
  | 'heading6'
  | 'title'
  | 'body'
  | 'caption';

interface TextProps {
  variant?: TextVariant;
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
}

const variantStyles: Record<TextVariant, string> = {
  heading1: 'text-[60px] leading-[80px] font-bold',
  heading4: 'text-[30px] leading-[46px] font-bold',
  heading6: 'text-[24px] leading-[38px] font-bold',
  title: 'text-[20px] leading-[28px] font-bold',
  body: 'text-[18px] leading-[26px] font-regular',
  caption: 'text-[16px] leading-[22px] font-regular',
};

export const Text: React.FC<TextProps> = ({
  variant = 'body',
  children,
  as: Component = 'span',
  className,
}) => {
  return <Component className={clsx(variantStyles[variant], className)}>{children}</Component>;
};

export default Text;
