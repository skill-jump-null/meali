import React, { useEffect } from 'react';
import clsx from 'clsx';
import Button from '../atoms/Button';
import Icon from '../atoms/Icon';
import Text from '../atoms/Text';
import IconText from '../molecules/IconText';

export interface LeaveRoomModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onConfirm?: () => void;
  isLeaving?: boolean;
  className?: string;
}

const LeaveRoomModal: React.FC<LeaveRoomModalProps> = ({
  isOpen = false,
  onClose,
  onConfirm,
  isLeaving = false,
  className,
}) => {
  // ESC 키로 모달 닫기
  useEffect(() => {
    if (!isOpen || isLeaving) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, isLeaving, onClose]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm?.();
  };

  const handleCancel = () => {
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={!isLeaving ? handleCancel : undefined}
      />

      {/* 모달 컨텐츠 */}
      <div
        className={clsx(
          'relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6',
          'transform transition-all duration-300 ease-in-out',
          isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0',
          className,
        )}
      >
        {/* 헤더 */}
        <IconText
          iconName="ExclamationTriangleIcon"
          textChildren="공부방 퇴실하기"
          className="mb-4"
        ></IconText>

        {/* 내용 */}
        <div className="mb-6 pl-1">
          <Text textVariant="body">정말로 공부방을 나가시겠습니까?</Text>
        </div>

        {/* 버튼 영역 */}
        <div className="flex gap-3 justify-end">
          <Button
            buttonVariant="outline"
            buttonSize="sm"
            onClick={handleCancel}
            disabled={isLeaving}
            className="px-4 py-2"
          >
            취소
          </Button>

          <Button
            buttonVariant="orange"
            buttonSize="sm"
            onClick={handleConfirm}
            disabled={isLeaving}
            className="px-4 py-2 flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white"
          >
            {isLeaving && (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
            )}
            {isLeaving ? '나가는 중...' : '퇴실하기'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LeaveRoomModal;
