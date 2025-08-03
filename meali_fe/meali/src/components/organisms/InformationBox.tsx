import React from 'react';
import clsx from 'clsx';
import { Text } from '../atoms/Text';
import { IconName } from '../atoms/Icon';
import IconText from '../molecules/IconText';

export interface InformationBoxProps {
  titleText: string;
  descriptionText?: string;
  iconName?: IconName;
  informationVariant?: 'info' | 'warning';
  className?: string;
}

const InformationBox: React.FC<InformationBoxProps> = ({
  titleText,
  descriptionText,
  iconName,
  informationVariant = 'info',
  className,
}) => {
  // variant에 따른 스타일 설정
  const variantStyles = {
    info: 'bg-tertiary border-primary',
    warning: 'bg-secondaryLight border-secondary',
  };
  // variant에 따른 아이콘 색상 설정
  const iconColors = {
    info: 'text-primary',
    warning: 'text-secondary',
  };

  return (
    <div
      className={clsx('border-l-4 p-4 rounded-r-lg', variantStyles[informationVariant], className)}
    >
      {/* 제목 영역 */}
      <div className="mb-3">
        {/* 아이콘이 있을 때 */}
        {iconName ? (
          <IconText
            iconName={iconName}
            textChildren={titleText}
            iconSize="md"
            textVariant="body"
            gap="lg"
            className={clsx(iconColors[informationVariant], 'font-medium text-gray-800')}
          />
        ) : (
          // 아이콘이 없을 때
          <Text
            textVariant="body"
            className={clsx(iconColors[informationVariant], 'font-medium text-gray-800')}
          >
            {titleText}
          </Text>
        )}
      </div>

      {/* 설명 영역 */}
      {descriptionText && (
        <div className="pl-9">
          <Text textVariant="caption" className="text-gray-700 leading-relaxed">
            {descriptionText}
          </Text>
        </div>
      )}
    </div>
  );
};

export default InformationBox;
