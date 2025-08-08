import React from 'react';
import StudyRoomLayout from '@/components/templates/StudyRoomLayout';
import { Participant } from '@/components/organisms/AvatarGroup';

const mockParticipants: Participant[] = [
  { id: '1', name: '김민수', isSpeaking: true },
  { id: '2', name: '이서연' },
  { id: '3', name: '박지훈' },
  { id: '4', name: '최유진' },
  { id: '5', name: '정우진' },
  { id: '6', name: '한서준' },
];

const StudyRoomPage: React.FC = () => {
  const [isMicOn, setIsMicOn] = React.useState(true);
  const [isScreenSharing, setIsScreenSharing] = React.useState(false);

  const handleScreenShare = () => setIsScreenSharing((v) => !v);
  const handleMicToggle = () => setIsMicOn((v) => !v);
  const handleLeaveRoom = () => {
    // TODO: 라우팅/정리 로직 연결
    alert('스터디룸을 나갑니다.');
  };

  return (
    <StudyRoomLayout
      participants={mockParticipants}
      onScreenShare={handleScreenShare}
      onMicToggle={handleMicToggle}
      onLeaveRoom={handleLeaveRoom}
      isMicOn={isMicOn}
      isScreenSharing={isScreenSharing}
    >
      {/* 여기에 화이트보드/문제 뷰 등 메인 콘텐츠 배치 */}
      <div className="min-h-[480px] flex items-center justify-center text-text-secondary">
        메인 수업 화면(화이트보드/문제 뷰)을 배치하세요.
      </div>
    </StudyRoomLayout>
  );
};

export default StudyRoomPage;
