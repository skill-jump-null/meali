import React, { useState } from 'react';
import clsx from 'clsx';
import { Text, TextVariant } from '../atoms/Text';
import Icon from '../atoms/Icon';
import ReplyBox from './ReplyBox';

export interface YourChatBoxProps {
  yourChatId: string;
  yourChatContent: string;
  yourChatTimestamp: string;
  textVariant?: TextVariant;
  onReply?: (yourChatId: string) => void;
  // 답글 대상 정보
  reply?: {
    replyName: string;
    replyContent: string;
  };
  className?: string;
}

const YourChatBox: React.FC<YourChatBoxProps> = ({
  yourChatId,
  yourChatContent,
  yourChatTimestamp,
  textVariant = 'body',
  onReply,
  reply,
  className,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleReplyClick = () => {
    if (onReply) {
      onReply(yourChatId);
    }
  };

  return (
    <div
      className={clsx(
        'flex items-end gap-1 mr-auto',
        reply ? 'max-w-[75%]' : 'max-w-[66.67%]', // 답글이 있으면 더 넓게
        className,
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 상대방 메시지 박스 */}
      <div
        className={clsx(
          'p-4 rounded-3xl rounded-tl-none bg-gray inline-block max-w-full relative group',
          reply ? 'min-w-[300px]' : '', // 답글이 있으면 최소 너비 보장
        )}
      >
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
          {yourChatContent}
        </Text>
      </div>

      {/* 시간 표시 / 답글 버튼 */}
      <div className="flex items-center min-w-[60px] justify-center mb-3">
        {/* 시간 (호버하지 않을 때) */}
        {!isHovered && (
          <Text textVariant="caption" className="text-text-secondary">
            {yourChatTimestamp}
          </Text>
        )}

        {/* 답글 버튼 (호버할 때) */}
        {isHovered && (
          <button
            onClick={handleReplyClick}
            className="p-1 rounded hover:bg-gray transition-colors"
          >
            <Icon
              iconName="ArrowUturnLeftIcon"
              iconSize="sm"
              className="text-text-secondary hover:text-text-primary transition-colors"
            />
          </button>
        )}
      </div>
    </div>
  );
};

export default YourChatBox;
