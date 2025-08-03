import React, { useState } from 'react';
import clsx from 'clsx';
import Icon, { IconName } from '../atoms/Icon';
import { Text } from '../atoms/Text';

export interface NotificationBoxProps {
  iconName: IconName;
  titleText: string;
  descriptionText: string;
  notificationVariant?: 'info' | 'progress' | 'success' | 'error';
  onClose?: () => void;
  className?: string;
}

const NotificationBox: React.FC<NotificationBoxProps> = ({
  iconName,
  titleText,
  descriptionText,
  notificationVariant = 'info',
  onClose,
  className,
}) => {
  const [isVisible, setIsVisible] = useState(true);

  // variant에 따른 아이콘 배경색과 아이콘 색상
  const iconStyles = {
    info: 'bg-tertiary text-primary',
    progress: 'bg-blue-100 text-blue-600',
    success: 'bg-green-100 text-green-600',
    error: 'bg-rose-100 text-rose-600',
  };

  const handleClose = () => {
    setIsVisible(false);
    onClose?.(); // 외부 핸들러도 호출 (선택적)
  };

  // 컴포넌트가 숨겨졌으면 렌더링하지 않음
  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={clsx(
        'fixed top-4 right-4 z-50 w-[30%] min-w-96 flex items-start gap-4 p-4 rounded-lg bg-white border border-gray shadow-lg',
        className,
      )}
    >
      {/* 아이콘 영역 */}
      <div
        className={clsx(
          'flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center',
          iconStyles[notificationVariant],
        )}
      >
        <Icon iconName={iconName} iconSize="md" iconWeight="bold" />
      </div>

      {/* 텍스트 영역 */}
      <div className="flex-1 min-w-0">
        {/* 제목 */}
        <div>
          <Text textVariant="body" className="text-text-primary">
            {titleText}
          </Text>
        </div>

        {/* 메시지 */}
        <div>
          <Text textVariant="caption" className="text-text-secondary">
            {descriptionText}
          </Text>
        </div>
      </div>

      {/* 닫기 버튼 */}
      {onClose && (
        <button
          onClick={handleClose}
          className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors border-0 bg-transparent"
        >
          <Icon iconName="XMarkIcon" iconSize="sm" iconWeight="bold" />
        </button>
      )}
    </div>
  );
};

export default NotificationBox;
