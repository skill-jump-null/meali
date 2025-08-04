import React from 'react';
import clsx from 'clsx';
import Icon, { IconName } from '../atoms/Icon';
import Text from '../atoms/Text';

export interface TitleBoxProps {
  iconName: IconName;
  titleText: string;
  hasBorder?: boolean;
  className?: string;
}

const TitleBox: React.FC<TitleBoxProps> = ({
  iconName,
  titleText,
  hasBorder = true,
  className,
}) => {
  return (
    <div
      className={clsx(
        'flex flex-row space-x-3',
        'items-center',
        hasBorder && 'border-b border-stroke py-6 mb-6',
        className,
      )}
    >
      <Icon iconName={iconName} iconSize="lg" iconWeight="bold" />
      <Text textVariant="heading6">{titleText}</Text>
    </div>
  );
};

export default TitleBox;
