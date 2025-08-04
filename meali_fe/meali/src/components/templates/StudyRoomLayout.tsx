import React from 'react';
import clsx from 'clsx';
import IconButton from '../molecules/IconButton';
import AvatarGroup, { Participant } from '../organisms/AvatarGroup';

export interface StudyRoomLayoutProps {
  children: React.ReactNode;
  participants?: Participant[];
  onScreenShare?: () => void;
  onMicToggle?: () => void;
  onLeaveRoom?: () => void;
  isMicOn?: boolean;
  isScreenSharing?: boolean;
  className?: string;
}

const StudyRoomLayout: React.FC<StudyRoomLayoutProps> = ({
  children,
  participants = [],
  onScreenShare,
  onMicToggle,
  onLeaveRoom,
  isMicOn = true,
  isScreenSharing = false,
  className,
}) => {
  return (
    <div className={clsx('min-h-screen bg-background flex flex-col', className)}>
      {/* 상단 참여자 영역 */}
      <div className="flex justify-end p-4">
        <AvatarGroup participants={participants} />
      </div>

      {/* 메인 컨텐츠 영역 */}
      <div className="flex-1">
        <div className="bg-white h-full">{children}</div>
      </div>

      {/* 하단 컨트롤 버튼 영역 */}
      <div className="flex justify-end p-4">
        <div className="flex items-center gap-2">
          {/* 화면 공유 버튼 */}
          <IconButton
            iconName="ComputerDesktopIcon"
            buttonVariant={isScreenSharing ? 'filled' : 'default'}
            buttonSize="md"
            iconWeight="normal"
            onClick={onScreenShare}
            className="min-w-[130px] max-w-[160px] whitespace-nowrap"
          >
            {isScreenSharing ? '공유 중' : '화면 공유'}
          </IconButton>

          {/* 마이크 버튼 */}
          <IconButton
            iconName={isMicOn ? 'MicrophoneIcon' : 'NoSymbolIcon'}
            buttonVariant="default"
            buttonSize="md"
            iconWeight="normal"
            onClick={onMicToggle}
            className="min-w-[140px] max-w-[180px] whitespace-nowrap"
          >
            {isMicOn ? '마이크 켜짐' : '음소거 해제'}
          </IconButton>

          {/* 나가기 버튼 */}
          <IconButton
            iconName="ArrowRightOnRectangleIcon"
            buttonVariant="default"
            buttonSize="md"
            iconWeight="normal"
            onClick={onLeaveRoom}
            className="min-w-[100px] max-w-[120px] whitespace-nowrap"
          >
            나가기
          </IconButton>
        </div>
      </div>
    </div>
  );
};

export default StudyRoomLayout;
