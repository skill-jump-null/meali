import React from 'react';
import clsx from 'clsx'; // 조건부 className 결합을 도와주는 유틸리티

// Text 스타일 Variant 타입 정의
type TextVariant =
  | 'heading1'
  | 'heading4'
  | 'heading6'
  | 'title'
  | 'body'
  | 'caption';

// 컴포넌트 Props 타입 정의
interface TextProps {
  variant?: TextVariant;         // 텍스트 스타일 종류
  children: React.ReactNode;     // 텍스트 내용
  as?: React.ElementType;  // h1, h4, p, span 등 HTML 태그 지정 (기본은 span)
  className?: string;            // 추가로 전달할 Tailwind 클래스
}

// variant별 Tailwind 클래스 매핑 객체
const variantStyles: Record<TextVariant, string> = {
  heading1: 'text-[60px] leading-[80px] font-bold',
  heading4: 'text-[30px] leading-[46px] font-bold',
  heading6: 'text-[24px] leading-[38px] font-bold',
  title: 'text-[20px] leading-[28px] font-bold',
  body: 'text-[18px] leading-[26px] font-normal',
  caption: 'text-[16px] leading-[22px] font-normal',
};

// Text 컴포넌트 정의
export const Text: React.FC<TextProps> = ({
  variant = 'body',       // 기본 스타일은 body
  children,
  as: Component = 'span', // 기본 태그는 span
  className,
}) => {
  return (
    <Component
      className={clsx(variantStyles[variant], className)}
    >
      {children}
    </Component>
  );
};

export default Text;