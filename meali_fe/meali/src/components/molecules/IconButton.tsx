import React from 'react';
import clsx from 'clsx';
import Button, { ButtonVariant, ButtonSize } from '../atoms/Button';
import Icon, { IconName, IconWeight } from '../atoms/Icon';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  iconName: IconName;
  buttonVariant?: ButtonVariant;
  buttonSize?: ButtonSize;
  iconWeight?: IconWeight;
  className?: string;
  children?: React.ReactNode;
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
  buttonVariant = 'filled', // 기본 variant는 'filled'
  buttonSize = 'lg', // 기본 크기는 'lg'
  iconWeight = 'normal',
  className,
  children,
  ...props
}) => {
  // 텍스트 유무에 따라 패딩 결정
  const paddingClass = children ? iconTextPadding[buttonSize] : iconOnlyPadding[buttonSize];

  return (
    <Button
      buttonVariant={buttonVariant}
      buttonSize={buttonSize}
      className={clsx('!w-auto', paddingClass, className)}
      {...props}
    >
      <div className={clsx('flex items-center', children && 'gap-2')}>
        <Icon iconName={iconName} iconSize={iconSizeMap[buttonSize]} iconWeight={iconWeight} />
        {children}
      </div>
    </Button>
  );
};

export default IconButton;
