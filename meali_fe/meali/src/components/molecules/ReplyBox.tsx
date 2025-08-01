import React from 'react';
import clsx from 'clsx';
import Icon, { IconName } from '../atoms/Icon';
import { Text, TextVariant } from '../atoms/Text';

export interface ReplyBoxProps {
  iconName?: IconName;
  replyToText?: string;
  contentText: string;
  textVariant?: TextVariant;
  className?: string;
  onClick?: () => void;
}

const ReplyBox: React.FC<ReplyBoxProps> = ({
  iconName = 'ArrowTurnDownRightIcon',
  replyToText = '에게 답장',
  contentText,
  textVariant = 'body',
  className,
  onClick,
}) => {
  return (
    <div
      className={clsx('flex items-center gap-2 p-3 w-full max-w-full overflow-hidden', className)}
      onClick={onClick}
    >
      {/* 답글 아이콘 */}
      <Icon
        iconName={iconName}
        iconSize="sm"
        iconWeight="normal"
        className="text-text-secondary flex-shrink-0"
      />

      {/* 답글 텍스트 */}
      <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden w-full max-w-full">
        <Text
          textVariant={textVariant}
          className="text-text-secondary whitespace-nowrap flex-shrink-0"
        >
          {replyToText}
        </Text>
        <Text textVariant={textVariant} className="text-text-secondary flex-shrink-0">
          |
        </Text>
        <div className="min-w-0 flex-1 overflow-hidden w-0">
          <Text textVariant="body" as="div" className="text-text-primary truncate block w-full">
            {contentText}
          </Text>
        </div>
      </div>
    </div>
  );
};

export default ReplyBox;
