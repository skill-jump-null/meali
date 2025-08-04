import React from 'react';
import clsx from 'clsx';
import Button, { ButtonVariant, ButtonSize, ButtonJustify } from '../atoms/Button';
import Icon, { IconName, IconWeight } from '../atoms/Icon';
import Text, { TextVariant } from '../atoms/Text';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  iconName: IconName;
  iconWeight?: IconWeight;
  buttonVariant?: ButtonVariant;
  buttonSize?: ButtonSize;
  buttonJustify?: ButtonJustify;
  textVariant?: TextVariant;
  rightText?: string;
  rightTextVariant?: TextVariant;
  children?: React.ReactNode;
  className?: string;
}

// 버튼 크기에 따른 아이콘 크기 매핑
const iconSizeMap: Record<ButtonSize, 'sm' | 'md' | 'lg'> = {
  xs: 'sm',
  sm: 'sm',
  md: 'md',
  lg: 'md',
  xl: 'lg',
};

// 아이콘 전용 패딩
const iconOnlyPadding: Record<ButtonSize, string> = {
  xs: '!p-2',
  sm: '!p-2.5',
  md: '!p-3',
  lg: '!p-3.5',
  xl: '!p-4',
};

// 아이콘 + 텍스트 패딩
const iconTextPadding: Record<ButtonSize, string> = {
  xs: '!px-2 !py-1',
  sm: '!px-3 !py-1.5',
  md: '!px-4 !py-2',
  lg: '!px-5 !py-2.5',
  xl: '!px-6 !py-3',
};

const IconButton: React.FC<IconButtonProps> = ({
  iconName,
  iconWeight = 'normal',
  buttonVariant = 'filled',
  buttonSize = 'lg',
  buttonJustify = 'center',
  textVariant = 'body',
  rightText,
  rightTextVariant,
  children,
  className,
  ...props
}) => {
  // 텍스트 유무에 따라 패딩 결정 (children 또는 rightText가 있으면 텍스트 패딩 사용)
  const hasText = children || rightText;
  const paddingClass = hasText ? iconTextPadding[buttonSize] : iconOnlyPadding[buttonSize];

  // rightTextVariant가 지정되지 않았으면 textVariant 사용
  const effectiveRightTextVariant = rightTextVariant || textVariant;

  return (
    <Button
      buttonVariant={buttonVariant}
      buttonSize={buttonSize}
      buttonJustify={buttonJustify}
      className={clsx('!w-full', paddingClass, className)}
      {...props}
    >
      <div className="flex items-center justify-between w-full">
        {/* 왼쪽: 아이콘 + 텍스트 */}
        <div className={clsx('flex items-center', children && 'gap-2')}>
          <Icon iconName={iconName} iconSize={iconSizeMap[buttonSize]} iconWeight={iconWeight} />
          {children && <Text textVariant={textVariant}>{children}</Text>}
        </div>

        {/* 오른쪽: 텍스트 */}
        {rightText && (
          <Text textVariant={effectiveRightTextVariant} className="text-right flex-shrink-0">
            {rightText}
          </Text>
        )}
      </div>
    </Button>
  );
};

export default IconButton;
