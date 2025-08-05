import React from 'react';
import clsx from 'clsx';
import Text from '../atoms/Text';
import Button from '../atoms/Button';
import LabelText from './LabelText';

export interface RoomCardProps {
  // 방 정보
  roomTitle: string;
  participantInfo: string;

  // 날짜 정보
  startDate: string;
  endDate: string;

  // 액션
  onEnterRoom?: () => void;

  // 스타일링
  className?: string;
  disabled?: boolean;
}

const RoomCard: React.FC<RoomCardProps> = ({
  roomTitle,
  participantInfo,
  startDate,
  endDate,
  onEnterRoom,
  className,
  disabled = false,
}) => {
  return (
    <div
      className={clsx(
        'bg-white rounded-lg p-6 shadow-md',
        disabled && 'opacity-50 cursor-not-allowed',
        className,
      )}
    >
      {/* 방 제목 */}
      <div className="mb-2">
        <Text textVariant="heading6">{roomTitle}</Text>
      </div>

      {/* 참여자 정보 */}
      <div className="mb-6">
        <Text textVariant="body">{participantInfo}</Text>
      </div>

      {/* 날짜 정보 */}
      <div className="space-y-2 mb-6">
        <LabelText labelChildren="시작 날짜" textChildren={startDate} />

        <LabelText labelChildren="종료 날짜" textChildren={endDate} />
      </div>

      {/* 입장 버튼 */}
      <Button
        buttonVariant="filled"
        buttonSize="lg"
        onClick={onEnterRoom}
        disabled={disabled}
        className="w-full"
      >
        입장하기
      </Button>
    </div>
  );
};

export default RoomCard;
