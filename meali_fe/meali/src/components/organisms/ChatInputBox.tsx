import React, { forwardRef } from 'react';
import clsx from 'clsx';
import IconButton from '../molecules/IconButton';
import TextareaField from '../molecules/TextareaField';
import ReplyBox from '../molecules/ReplyBox';

export interface ChatInputBoxProps {
  onSendMessage?: (message: string, replyTo?: ReplyInfo) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  replyInfo?: ReplyInfo | null;
  onCancelReply?: () => void;
  message: string;
  onMessageChange: (message: string) => void;
}

export interface ReplyInfo {
  messageId: string;
  replyToText: string;
  contentText: string;
}

const ChatInputBox = forwardRef<HTMLTextAreaElement, ChatInputBoxProps>(
  (
    {
      onSendMessage,
      placeholder = '메시지를 입력하세요.',
      className,
      disabled = false,
      replyInfo,
      onCancelReply,
      message,
      onMessageChange,
    },
    ref,
  ) => {
    // 텍스트 입력창의 값이 변경될 때 외부 상태를 업데이트
    const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onMessageChange(e.target.value);
    };

    // 메시지 전송 처리 (텍스트가 비어있지 않을 때만 전송)
    const handleSendMessage = () => {
      if (message.trim()) {
        onSendMessage?.(message, replyInfo || undefined);
      }
    };

    // 키보드 입력 처리 (Enter 키로 메시지 전송, Shift+Enter로 줄바꿈)
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        handleSendMessage();
      }
    };

    // 답글 모드 취소 (X 버튼 클릭 시)
    const handleCancelReply = () => {
      onCancelReply?.();
    };

    return (
      <div className={clsx('w-full bg-white', className)}>
        {/* 답글 박스*/}
        {replyInfo && (
          <div className="flex items-center justify-between gap-2 px-5">
            <div className="flex-1 min-w-0">
              <ReplyBox
                messageId={replyInfo.messageId}
                replyToText={replyInfo.replyToText}
                contentText={replyInfo.contentText}
              />
            </div>
            <div className="flex-shrink-0">
              <IconButton
                iconName="XMarkIcon"
                buttonVariant="ghost"
                buttonSize="sm"
                onClick={handleCancelReply}
                textVariant="caption"
              />
            </div>
          </div>
        )}

        {/* 메인 입력 영역 */}
        <div className="px-4 py-3">
          {/* 입력창과 버튼 */}
          <div className="flex items-end gap-3">
            {/* 메시지 입력창 */}
            <div className="flex-1">
              <TextareaField
                ref={ref}
                placeholder={placeholder}
                textareaProps={{
                  value: message,
                  onChange: handleMessageChange,
                  onKeyDown: handleKeyDown,
                  rows: 2,
                  disabled,
                  className: 'resize-none min-h-[80px] max-h-[150px] overflow-y-auto',
                }}
              />
            </div>

            {/* 전송 버튼 */}
            <div className="flex-shrink-0">
              <IconButton
                iconName="PaperAirplaneIcon"
                buttonVariant="filled"
                buttonSize="md"
                onClick={handleSendMessage}
                disabled={disabled || !message.trim()}
                className="min-w-[40px]"
                textVariant="body"
              />
            </div>
          </div>
        </div>
      </div>
    );
  },
);

ChatInputBox.displayName = 'ChatInputBox';

export default ChatInputBox;
