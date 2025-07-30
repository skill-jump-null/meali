import React from 'react';
import clsx from 'clsx';

// Text 스타일 Variant 타입 정의
export type TextVariant = 'heading1' | 'heading4' | 'heading6' | 'title' | 'body' | 'caption';

interface TextProps {
  textVariant?: TextVariant;
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
}

const variantStyles: Record<TextVariant, string> = {
  heading1: 'text-[60px] leading-[60px] font-bold',
  heading4: 'text-[30px] leading-[30px] font-bold',
  heading6: 'text-[24px] leading-[24px] font-bold',
  title: 'text-[18px] leading-[18px] font-bold',
  body: 'text-[16px] leading-[16px] font-regular',
  caption: 'text-[14px] leading-[14px] font-regular',
};

export const Text: React.FC<TextProps> = ({
  textVariant = 'body',
  children,
  as: Component = 'span',
  className,
}) => {
  return <Component className={clsx(variantStyles[textVariant], className)}>{children}</Component>;
};

export default Text;
