import React from 'react';
import clsx from 'clsx';
import LabelText from './LabelText';
import Text, { TextVariant } from '../atoms/Text';
import Button from '../atoms/Button';
import Icon from '../atoms/Icon';

export interface AccordionContentProps {
  children?: React.ReactNode;
  isExpanded?: boolean;
  className?: string;
  startDateText?: string;
  endDateText?: string;
  answerText?: string;
  descriptionText?: string;
  labelVariant?: TextVariant;
  valueVariant?: TextVariant;
  answerVariant?: TextVariant;
  descriptionVariant?: TextVariant;
  showEditButton?: boolean;
  onEditClick?: () => void;
  showDeleteButton?: boolean;
  onDeleteClick?: () => void;
}

const AccordionContent: React.FC<AccordionContentProps> = ({
  children,
  isExpanded = false,
  className,
  startDateText,
  endDateText,
  answerText,
  descriptionText,
  labelVariant = 'body',
  valueVariant = 'body',
  answerVariant = 'body',
  descriptionVariant = 'body',
  showEditButton = false,
  onEditClick,
  showDeleteButton = false,
  onDeleteClick,
}) => {
  if (!isExpanded) return null;

  return (
    <div className={clsx('border border-t-0 border-stroke rounded-b-md bg-white', className)}>
      {/* 상단 정보 섹션 */}
      {(startDateText || endDateText || answerText) && (
        <div className="px-8 py-4 bg-gray">
          {/* 날짜 정보가 있는 경우 */}
          {(startDateText || endDateText) && (
            <div className="flex gap-6">
              {startDateText && (
                <LabelText
                  labelChildren="시작 날짜"
                  textChildren={startDateText}
                  direction="horizontal"
                  gap="md"
                  labelWeight="medium"
                  textVariant={valueVariant}
                />
              )}
              {endDateText && (
                <LabelText
                  labelChildren="종료 날짜"
                  textChildren={endDateText}
                  direction="horizontal"
                  gap="md"
                  labelWeight="medium"
                  textVariant={valueVariant}
                />
              )}
            </div>
          )}

          {/* 정답 텍스트만 있는 경우 */}
          {answerText && !startDateText && !endDateText && (
            <LabelText
              labelChildren="정답"
              textChildren={answerText}
              direction="horizontal"
              gap="md"
              labelWeight="medium"
              textVariant={answerVariant}
            />
          )}
        </div>
      )}

      {/* 설명 텍스트 */}
      {descriptionText && (
        <div className="px-8 py-4">
          <Text textVariant={descriptionVariant} className="leading-relaxed whitespace-pre-wrap">
            {descriptionText}
          </Text>
        </div>
      )}

      {/* 수정 및 삭제 버튼 */}
      {(showEditButton || showDeleteButton) && (
        <div className="p-4 flex justify-end gap-2">
          {showEditButton && (
            <Button buttonSize="sm" buttonVariant="ghost" onClick={onEditClick}>
              <Icon iconName="PencilIcon" iconSize="sm" />
            </Button>
          )}
          {showDeleteButton && (
            <Button buttonSize="sm" buttonVariant="ghost" onClick={onDeleteClick}>
              <Icon iconName="TrashIcon" iconSize="sm" />
            </Button>
          )}
        </div>
      )}

      {/* 커스텀 children */}
      {children && <div className="px-6 py-4">{children}</div>}
    </div>
  );
};

export default AccordionContent;
