import React, { useState } from 'react';
import clsx from 'clsx';
import { Text, TextVariant } from '../atoms/Text';
import Icon from '../atoms/Icon';
import ReplyBox from './ReplyBox';

export interface MyChatBoxProps {
  myChatId: string;
  myChatContent: string;
  myChatTimestamp: string;
  textVariant?: TextVariant;
  onDelete?: (myChatId: string) => void;
  reply?: {
    // 답글 대상 정보
    replyName: string;
    replyContent: string;
  };
  className?: string;
}

const MyChatBox: React.FC<MyChatBoxProps> = ({
  myChatId,
  myChatContent,
  myChatTimestamp,
  textVariant = 'body',
  onDelete,
  reply,
  className,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleDeleteClick = () => {
    if (onDelete) {
      onDelete(myChatId);
    }
  };

  return (
    <div
      className={clsx('flex items-end gap-1 max-w-[66.67%] ml-auto flex-row-reverse', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 내 메시지 박스 */}
      <div className="p-4 rounded-3xl rounded-tr-none bg-tertiary flex-1">
        {/* 답글 대상 표시 (답글이 포함된 경우) */}
        {reply && (
          <>
            <div className="mb-1 overflow-hidden w-full max-w-full">
              <ReplyBox
                replyToText={`${reply.replyName}에게 답장`}
                contentText={reply.replyContent}
                className="max-w-full overflow-hidden pt-0 w-full"
              />
            </div>
            {/* 답글과 메시지 사이 구분선 */}
            <div className="border-b border-stroke mb-3"></div>
          </>
        )}

        {/* 메시지 내용 */}
        <Text textVariant={textVariant} className="leading-relaxed whitespace-pre-wrap break-words">
          {myChatContent}
        </Text>
      </div>

      {/* 시간 표시 / 삭제 버튼 */}
      <div className="flex items-center min-w-[60px] justify-center mb-3">
        {/* 시간 (호버하지 않을 때) */}
        {!isHovered && (
          <Text textVariant="caption" className="text-text-secondary">
            {myChatTimestamp}
          </Text>
        )}

        {/* 삭제 버튼 (호버할 때) */}
        {isHovered && (
          <button
            onClick={handleDeleteClick}
            className="p-1 rounded hover:bg-gray transition-colors"
          >
            <Icon
              iconName="TrashIcon"
              iconSize="sm"
              className="text-text-secondary hover:text-text-primary transition-colors"
            />
          </button>
        )}
      </div>
    </div>
  );
};

export default MyChatBox;
