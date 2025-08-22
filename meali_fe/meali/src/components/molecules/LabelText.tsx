import React from 'react';
import clsx from 'clsx';
import Label, { LabelWeight } from '../atoms/Label';
import Text, { TextVariant } from '../atoms/Text';

export interface LabelTextProps {
  labelChildren: string;
  textChildren: string;
  labelWeight?: LabelWeight;
  textVariant?: TextVariant;
  direction?: 'horizontal' | 'vertical';
  gap?: 'sm' | 'md' | 'lg';
  align?: 'start' | 'center' | 'end';
  className?: string;
  labelProps?: React.LabelHTMLAttributes<HTMLLabelElement>;
}

const gapStyles = {
  horizontal: {
    sm: 'space-x-2',
    md: 'space-x-3',
    lg: 'space-x-4',
  },
  vertical: {
    sm: 'space-y-0.5',
    md: 'space-y-1.5',
    lg: 'space-y-2.5',
  },
};

const alignStyles = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
};

const LabelText: React.FC<LabelTextProps> = ({
  labelChildren,
  textChildren,
  labelWeight = 'regular',
  textVariant = 'body',
  direction = 'horizontal', // 기본 방향 '가로', 정렬은 'center'
  gap = 'sm',
  align,
  className,
  labelProps,
}) => {
  // 방향에 따른 기본 정렬 설정([가로,센터], [세로,시작 ])
  const defaultAlign = direction === 'horizontal' ? 'center' : 'start';
  const finalAlign = align || defaultAlign;
  // 방향에 따른 flex-direction 및 간격 클래스 설정
  const flexDirection = direction === 'horizontal' ? 'flex-row' : 'flex-col';
  const gapClass = gapStyles[direction][gap];

  return (
    <div className={clsx('flex', flexDirection, gapClass, alignStyles[finalAlign], className)}>
      <Label labelWeight={labelWeight} className="whitespace-nowrap" {...labelProps}>
        {labelChildren}
      </Label>
      <Text textVariant={textVariant}>{textChildren}</Text>
    </div>
  );
};

export default LabelText;
