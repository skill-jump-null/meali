import React from 'react';
import clsx from 'clsx';
import IconText from './IconText';
import Text, { TextVariant } from '../atoms/Text';
import Icon, { IconName, IconWeight } from '../atoms/Icon';

export interface AccordionHeaderProps {
  iconName: IconName;
  titleText: string;
  dateText?: string;
  isExpanded?: boolean;
  onToggle?: () => void;
  iconWeight?: IconWeight;
  titleVariant?: TextVariant;
  dateVariant?: TextVariant;
  className?: string;
}

const AccordionHeader: React.FC<AccordionHeaderProps> = ({
  iconName,
  titleText,
  dateText,
  isExpanded = false,
  onToggle,
  iconWeight = 'normal',
  titleVariant = 'title',
  dateVariant = 'caption',
  className,
}) => {
  return (
    <div
      className={clsx(
        'flex items-center justify-between p-5 cursor-pointer transition-colors',
        isExpanded ? 'border border-b-0 border-stroke' : 'border border-stroke',
        isExpanded ? 'rounded-t-md' : 'rounded-md',
        className,
      )}
      onClick={onToggle}
    >
      {/* 왼쪽: 아이콘 + 제목*/}
      <div className="flex items-center justify-between flex-1 mr-8">
        <IconText
          iconName={iconName}
          iconSize="md"
          textChildren={titleText}
          iconWeight={iconWeight}
          textVariant={titleVariant}
        />
        {dateText && <Text textVariant={dateVariant}>{dateText}</Text>}
      </div>

      {/* 오른쪽: 펼치기/접기 아이콘 */}
      <Icon
        iconName="ChevronDownIcon"
        iconSize="md"
        iconWeight="normal"
        className={clsx('transition-transform duration-200', isExpanded && 'rotate-180')}
      />
    </div>
  );
};

export default AccordionHeader;
