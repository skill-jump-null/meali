import React from 'react';
import clsx from 'clsx';
import Icon, { IconName, IconSize, IconWeight } from '../atoms/Icon';
import Text, { TextVariant } from '../atoms/Text';

export interface IconTextProps {
  iconName: IconName;
  textChildren: string;
  iconSize?: IconSize; // 아이콘 크기
  iconWeight?: IconWeight; // 아이콘 굵기
  textVariant?: TextVariant; // 텍스트 스타일
  gap?: 'sm' | 'md' | 'lg'; // 아이콘과 텍스트 사이 간격
  align?: 'start' | 'center' | 'end'; // 세로 정렬
  className?: string;
}

// 아이콘과 텍스트 사이 간격 스타일
const gapStyles = {
  sm: 'space-x-1',
  md: 'space-x-2', // 디폴트
  lg: 'space-x-3',
};
// 세로 정렬 스타일
const alignStyles = {
  start: 'items-start',
  center: 'items-center', // 디폴트
  end: 'items-end',
};

// IconText 기본 스타일은 Title에 맞춰 놓음
const IconText: React.FC<IconTextProps> = ({
  iconName,
  textChildren,
  iconSize = 'lg',
  iconWeight = 'bold',
  textVariant = 'heading6',
  gap = 'lg',
  align = 'center',
  className,
}) => {
  return (
    <div className={clsx('flex flex-row', gapStyles[gap], alignStyles[align], className)}>
      <Icon iconName={iconName} iconSize={iconSize} iconWeight={iconWeight} />
      <Text textVariant={textVariant}>{textChildren}</Text>
    </div>
  );
};

export default IconText;
