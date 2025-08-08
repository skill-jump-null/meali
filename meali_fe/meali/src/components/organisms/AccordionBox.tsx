import React, { useState } from 'react';
import clsx from 'clsx';
import AccordionHeader from '../molecules/AccordionHeader';
import AccordionContent from '../molecules/AccordionContent';
import { IconName, IconWeight } from '../atoms/Icon';
import { TextVariant } from '../atoms/Text';

export interface AccordionBoxProps {
  // Header props
  iconName: IconName;
  titleText: string;
  dateText?: string;
  iconWeight?: IconWeight;
  titleVariant?: TextVariant;
  dateVariant?: TextVariant;

  // Content props
  startDateText?: string;
  endDateText?: string;
  answerText?: string;
  descriptionText?: string;
  labelVariant?: TextVariant;
  valueVariant?: TextVariant;
  answerVariant?: TextVariant;
  descriptionVariant?: TextVariant;
  children?: React.ReactNode;

  // Accordion props
  defaultExpanded?: boolean;
  className?: string;
  onToggle?: (isExpanded: boolean) => void;

  // 수정 및 삭제 버튼 관련
  showEditButton?: boolean;
  onEditClick?: () => void;
  showDeleteButton?: boolean;
  onDeleteClick?: () => void;
}

const AccordionBox: React.FC<AccordionBoxProps> = ({
  // Header props
  iconName,
  titleText,
  dateText,
  iconWeight = 'normal',
  titleVariant = 'title',
  dateVariant = 'caption',

  // Content props
  startDateText,
  endDateText,
  answerText,
  descriptionText,
  labelVariant = 'body',
  valueVariant = 'body',
  answerVariant = 'body',
  descriptionVariant = 'body',
  children,

  // Accordion props
  defaultExpanded = false,
  className,
  onToggle,

  // 수정 및 삭제 버튼 관련
  showEditButton = false,
  onEditClick,
  showDeleteButton = false,
  onDeleteClick,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const handleToggle = () => {
    const newExpanded = !isExpanded;
    setIsExpanded(newExpanded);
    onToggle?.(newExpanded);
  };

  return (
    <div className={clsx('w-full', className)}>
      <AccordionHeader
        iconName={iconName}
        titleText={titleText}
        dateText={dateText}
        isExpanded={isExpanded}
        onToggle={handleToggle}
        iconWeight={iconWeight}
        titleVariant={titleVariant}
        dateVariant={dateVariant}
      />

      <AccordionContent
        isExpanded={isExpanded}
        startDateText={startDateText}
        endDateText={endDateText}
        answerText={answerText}
        descriptionText={descriptionText}
        labelVariant={labelVariant}
        valueVariant={valueVariant}
        answerVariant={answerVariant}
        descriptionVariant={descriptionVariant}
        showEditButton={showEditButton}
        onEditClick={onEditClick}
        showDeleteButton={showDeleteButton}
        onDeleteClick={onDeleteClick}
      >
        {children}
      </AccordionContent>
    </div>
  );
};

export default AccordionBox;
