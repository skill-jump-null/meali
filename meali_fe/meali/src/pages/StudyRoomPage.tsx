import React, { useState, useEffect } from 'react';
import StudyRoomLayout from '@/components/templates/StudyRoomLayout';
import { Participant } from '@/components/organisms/AvatarGroup';
import { useMeetingRoom } from '@/hooks/useMeetingRoom';
import { useRoomParams } from '@/router/hooks';
import { useAuthStore } from '@/store/authStore';
import VideoComponent from '@/components/molecules/VideoComponent';
import AudioComponent from '@/components/molecules/AudioComponent';
import ScreenShareComponent from '@/components/molecules/ScreenShareComponent';

const StudyRoomPage: React.FC = () => {
  const { roomId } = useRoomParams();
  const user = useAuthStore((state) => state.user);

  // 회의실 관련 상태 및 함수들
  const {
    room,
    isConnected,
    isConnecting,
    error,
    localTrack,
    localScreenShareTrack,
    remoteTracks,
    screenShareTrack,
    isCameraEnabled,
    isMicEnabled,
    isScreenSharing,
    joinRoom,
    leaveRoom,
    toggleCamera,
    toggleMicrophone,
    toggleScreenShare,
    hasScreenShare,
    activeScreenShareTrack,
    activeScreenShareIdentity,
  } = useMeetingRoom();

  // 참가자 정보 (실시간 업데이트)
  const [participants, setParticipants] = useState<Participant[]>([]);

  // 방 자동 입장
  useEffect(() => {
    if (roomId && user && !isConnected && !isConnecting) {
      joinRoom({
        roomName: roomId,
        participantName: user.name,
      });
    }
  }, [roomId, user, isConnected, isConnecting, joinRoom]);

  // 참가자 목록 업데이트
  useEffect(() => {
    const newParticipants: Participant[] = [];

    // 본인 추가
    if (user) {
      newParticipants.push({
        id: user.userId,
        name: user.name,
        isSpeaking: false, // TODO: 실제 음성 감지 로직 연결
      });
    }

    // 원격 참가자들 추가
    remoteTracks.forEach((track) => {
      if (track.trackPublication.kind === 'video') {
        newParticipants.push({
          id: track.participantIdentity,
          name: track.participantIdentity,
          isSpeaking: false, // TODO: 실제 음성 감지 로직 연결
        });
      }
    });

    setParticipants(newParticipants);
  }, [user, remoteTracks]);

  // 방 나가기 핸들러
  const handleLeaveRoom = async () => {
    await leaveRoom();
    // TODO: 이전 페이지로 돌아가는 라우팅 로직
    window.history.back();
  };

  // 연결 상태 처리
  if (isConnecting) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">화상회의에 참가하는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">연결 오류</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <StudyRoomLayout
      participants={participants}
      onScreenShare={toggleScreenShare}
      onMicToggle={toggleMicrophone}
      onLeaveRoom={handleLeaveRoom}
      isMicOn={isMicEnabled}
      isScreenSharing={isScreenSharing}
    >
      {/* 화상회의 메인 영역 */}
      <div className="flex gap-4 w-full h-full">
        {/* 메인 비디오 영역 */}
        <div className={`${hasScreenShare ? 'flex-[3]' : 'flex-1'} flex flex-col gap-4`}>
          {hasScreenShare ? (
            // 화면 공유 모드
            <div className="relative h-full">
              {activeScreenShareTrack && (
                <ScreenShareComponent
                  track={activeScreenShareTrack}
                  participantIdentity={activeScreenShareIdentity || 'Unknown'}
                  isScreenShare={true}
                  onAnnotationMode={true}
                >
                  {/* TODO: 주석 캔버스 컴포넌트 추가 */}
                </ScreenShareComponent>
              )}
            </div>
          ) : (
            // 일반 비디오 그리드 모드
            <div className="grid grid-cols-2 gap-4 h-full">
              {/* 로컬 비디오 */}
              {localTrack && (
                <VideoComponent
                  track={localTrack}
                  participantIdentity={user?.name || '나'}
                  local={true}
                />
              )}

              {/* 원격 비디오들 */}
              {remoteTracks.map((remoteTrack) =>
                remoteTrack.trackPublication.kind === 'video' ? (
                  <VideoComponent
                    key={remoteTrack.trackPublication.trackSid}
                    track={remoteTrack.trackPublication.videoTrack!}
                    participantIdentity={remoteTrack.participantIdentity}
                  />
                ) : remoteTrack.trackPublication.kind === 'audio' ? (
                  <AudioComponent
                    key={remoteTrack.trackPublication.trackSid}
                    track={remoteTrack.trackPublication.audioTrack! as any}
                  />
                ) : null,
              )}
            </div>
          )}
        </div>

        {/* 사이드 비디오 패널 (화면 공유 시에만 표시) */}
        {hasScreenShare && (
          <div className="flex-1 max-w-xs flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-gray-800">
              참가자 ({participants.length}명)
            </h3>

            {/* 로컬 비디오 (작은 크기) */}
            {localTrack && (
              <div className="h-32">
                <VideoComponent
                  track={localTrack}
                  participantIdentity={user?.name || '나'}
                  local={true}
                />
              </div>
            )}

            {/* 원격 비디오들 (작은 크기) */}
            {remoteTracks.map((remoteTrack) =>
              remoteTrack.trackPublication.kind === 'video' ? (
                <div key={remoteTrack.trackPublication.trackSid} className="h-32">
                  <VideoComponent
                    track={remoteTrack.trackPublication.videoTrack!}
                    participantIdentity={remoteTrack.participantIdentity}
                  />
                </div>
              ) : remoteTrack.trackPublication.kind === 'audio' ? (
                <AudioComponent
                  key={remoteTrack.trackPublication.trackSid}
                  track={remoteTrack.trackPublication.audioTrack! as any}
                />
              ) : null,
            )}
          </div>
        )}
      </div>

      {/* 연결 상태 표시 */}
      {!isConnected && (
        <div className="fixed top-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg">
          화상회의 연결 중...
        </div>
      )}

      {/* 카메라 토글 버튼 (추가적인 컨트롤) */}
      <div className="fixed bottom-4 left-4 flex gap-2">
        <button
          onClick={toggleCamera}
          className={`px-4 py-2 rounded-lg font-medium ${
            isCameraEnabled
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-red-600 text-white hover:bg-red-700'
          }`}
        >
          📹 {isCameraEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
    </StudyRoomLayout>
  );
};

export default StudyRoomPage;
