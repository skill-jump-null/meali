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
    <div className={clsx('flex items-center gap-2 p-3', className)} onClick={onClick}>
      {/* 답글 아이콘 */}
      <Icon
        iconName={iconName}
        iconSize="sm"
        iconWeight="normal"
        className="text-text-secondary flex-shrink-0"
      />

      {/* 답글 텍스트 */}
      <div className="flex items-center gap-2">
        <Text textVariant={textVariant} className="text-text-secondary">
          {replyToText}
        </Text>
        <Text textVariant={textVariant} className="text-text-secondary">
          |
        </Text>
        <Text textVariant={textVariant} className="text-text-primary">
          {contentText}
        </Text>
      </div>
    </div>
  );
};

export default ReplyBox;
