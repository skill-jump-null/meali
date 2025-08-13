import React, { useState, useEffect, useRef } from 'react';
import StudyRoomLayout from '@/components/templates/StudyRoomLayout';
import { Participant } from '@/components/organisms/AvatarGroup';
import { useMeetingRoom } from '@/hooks/useMeetingRoom';
import { useRealtimeAnnotation } from '@/hooks/useRealtimeAnnotation';
import { useRoomParams, useAppNavigate } from '@/router/hooks';
import { useAuthStore } from '@/store/authStore';
import VideoComponent from '@/components/molecules/VideoComponent';
import AudioComponent from '@/components/molecules/AudioComponent';
import ScreenShareComponent from '@/components/molecules/ScreenShareComponent';
import AnnotationCanvas from '@/components/molecules/AnnotationCanvas';
import LeaveRoomModal from '@/components/organisms/LeaveRoomModal';
import NotificationBox from '@/components/organisms/NotificationBox';

const StudyRoomPage: React.FC = () => {
  const { roomId } = useRoomParams();
  const navigate = useAppNavigate();
  const user = useAuthStore((state) => state.user);

  // 주석 표시 상태
  const [isAnnotationVisible, setIsAnnotationVisible] = useState(true);

  // 퇴실 모달 상태
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  // 회의실 관련 상태 및 함수들
  const {
    room,
    isConnected,
    isConnecting,
    error,
    localTrack,
    remoteTracks,
    remoteParticipants,
    remoteParticipantStates,
    isCameraEnabled,
    isMicEnabled,
    isScreenSharing,
    notification,
    joinRoom,
    leaveRoom,
    toggleCamera,
    toggleMicrophone,
    toggleScreenShare,
    clearNotification,
    hasScreenShare,
    activeScreenShareTrack,
    activeScreenShareIdentity,
  } = useMeetingRoom();

  // 실시간 주석 기능
  const { remoteDrawings, myDrawings, sendDrawingData, clearAllAnnotations, isReceivingData } =
    useRealtimeAnnotation({
      room,
      participantId: user?.name || 'Unknown',
    });

  // 참가자 정보 (실시간 업데이트)
  const [participants, setParticipants] = useState<Participant[]>([]);

  // 무한루프 방지를 위한 ref
  const hasAttemptedConnection = useRef(false);

  // 브라우저 새로고침/닫기 시 연결 정리
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isConnected) {
        // 브라우저가 닫히기 전에 연결 해제
        leaveRoom();

        // 사용자에게 확인 메시지 표시
        event.preventDefault();
        event.returnValue = '공부방을 나가시겠습니까? 화상회의 연결이 종료됩니다.';
        return event.returnValue;
      }
    };

    const handleUnload = () => {
      if (isConnected) {
        leaveRoom();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('unload', handleUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('unload', handleUnload);
    };
  }, [isConnected, leaveRoom]);

  // 방 자동 입장
  useEffect(() => {
    // 이미 연결 시도했으면 스킵
    if (hasAttemptedConnection.current) {
      return;
    }

    if (roomId && user && !isConnected && !isConnecting) {
      hasAttemptedConnection.current = true;

      // 중첩된 user 객체 처리
      const actualUser = (user as any).user || user;
      const participantName = actualUser.name || actualUser.userId || 'Unknown';

      joinRoom({
        roomName: roomId,
        participantName: participantName,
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
    remoteParticipants.forEach((participantIdentity) => {
      newParticipants.push({
        id: participantIdentity,
        name: participantIdentity,
        isSpeaking: false, // TODO: 실제 음성 감지 로직 연결
      });
    });

    setParticipants(newParticipants);
  }, [user, remoteParticipants, remoteTracks, hasScreenShare]);

  // 방 나가기 핸들러 (모달 열기)
  const handleLeaveRoom = () => {
    setIsLeaveModalOpen(true);
  };

  // 퇴실 확인 핸들러
  const handleConfirmLeave = async () => {
    try {
      setIsLeaving(true);

      // 화상회의 연결 종료
      await leaveRoom();

      // 모달 닫기
      setIsLeaveModalOpen(false);

      // 창 닫기 시도
      try {
        window.close();

        // 창이 닫히지 않는 경우를 대비한 대체 방법
        setTimeout(() => {
          // 홈페이지로 이동 또는 이전 페이지로 이동
          if (window.history.length > 1) {
            window.history.back();
          } else {
            // 히스토리가 없는 경우 홈으로 이동
            navigate.goHome();
          }
        }, 500);
      } catch (closeError) {
        console.log('창 닫기 실패, 홈페이지로 이동');
        navigate.goHome();
      }
    } catch (error) {
      console.error('퇴실 중 오류 발생:', error);
      // 오류 발생 시에도 페이지를 떠나도록 함
      navigate.goHome();
    } finally {
      setIsLeaving(false);
    }
  };

  // 퇴실 취소 핸들러
  const handleCancelLeave = () => {
    setIsLeaveModalOpen(false);
  };

  // 주석 토글 핸들러
  const handleAnnotationToggle = () => {
    setIsAnnotationVisible(!isAnnotationVisible);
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
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            다시 시도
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
      onCameraToggle={toggleCamera}
      onLeaveRoom={handleLeaveRoom}
      onAnnotationToggle={handleAnnotationToggle}
      onClearAnnotations={clearAllAnnotations}
      isMicOn={isMicEnabled}
      isCameraOn={isCameraEnabled}
      isScreenSharing={isScreenSharing}
      isAnnotationOn={isAnnotationVisible}
      hasScreenShare={hasScreenShare}
      localTrack={localTrack}
      remoteTracks={remoteTracks.map((track) => ({
        trackPublication: {
          trackSid: track.trackPublication.trackSid,
          kind: track.trackPublication.kind as 'video' | 'audio',
          videoTrack: track.trackPublication.videoTrack,
          audioTrack: track.trackPublication.audioTrack,
        },
        participantIdentity: track.participantIdentity,
      }))}
      remoteParticipantStates={remoteParticipantStates}
      user={user ? { name: user.name } : undefined}
    >
      {/* 화상회의 메인 영역 */}
      <div className="flex gap-4 w-full h-full">
        {/* 메인 비디오 영역 */}
        <div className="flex-1 flex flex-col gap-4 h-full">
          {hasScreenShare ? (
            // 화면 공유 모드
            <>
              <div className="relative w-full h-full flex items-center justify-center bg-black">
                {activeScreenShareTrack && (
                  <ScreenShareComponent
                    track={activeScreenShareTrack}
                    participantIdentity={activeScreenShareIdentity || 'Unknown'}
                    isScreenShare={true}
                    onAnnotationMode={isAnnotationVisible}
                    className="w-full h-full"
                  >
                    {isAnnotationVisible && (
                      <AnnotationCanvas
                        width={800}
                        height={600}
                        participantId={user?.name || 'Unknown'}
                        onDrawingData={sendDrawingData}
                        remoteDrawings={remoteDrawings}
                        myDrawings={myDrawings}
                      />
                    )}
                  </ScreenShareComponent>
                )}
              </div>
              {/* 화면 공유 모드에서도 오디오 렌더링 */}
              {(() => {
                const audioTracks: typeof remoteTracks = [];
                remoteTracks.forEach((remoteTrack) => {
                  if (remoteTrack.trackPublication.kind === 'audio') {
                    audioTracks.push(remoteTrack);
                  }
                });
                return audioTracks.map((remoteTrack) => (
                  <AudioComponent
                    key={`audio-${remoteTrack.trackPublication.trackSid}`}
                    track={remoteTrack.trackPublication.audioTrack! as any}
                  />
                ));
              })()}
            </>
          ) : (
            // 일반 비디오 그리드 모드
            <div
              className={`grid gap-2 w-full h-full ${(() => {
                const totalParticipants = 1 + remoteParticipants.size; // 본인 + 원격 참가자들

                if (totalParticipants <= 1) return 'grid-cols-1'; // 혼자일 때 전체 화면
                if (totalParticipants === 2) return 'grid-cols-2'; // 2명일 때
                if (totalParticipants <= 4) return 'grid-cols-2 grid-rows-2'; // 3-4명일 때
                if (totalParticipants <= 6) return 'grid-cols-3 grid-rows-2'; // 5-6명일 때
                return 'grid-cols-3 grid-rows-3 overflow-hidden'; // 7명 이상일 때
              })()}`}
            >
              {/* 로컬 비디오 - 카메라가 꺼져있어도 항상 표시 */}
              <div className="w-full h-full">
                <VideoComponent
                  track={isCameraEnabled ? localTrack : null}
                  participantIdentity={user?.name || '나'}
                  local={true}
                  isMicEnabled={isMicEnabled}
                />
              </div>

              {/* 원격 비디오들 - 모든 참가자 표시 (비디오 트랙이 없어도) */}
              {(() => {
                const videoTrackMap = new Map<string, (typeof remoteTracks)[0]>();
                const audioTracks: typeof remoteTracks = [];

                // 비디오와 오디오 트랙을 분류
                remoteTracks.forEach((remoteTrack) => {
                  if (remoteTrack.trackPublication.kind === 'video') {
                    videoTrackMap.set(remoteTrack.participantIdentity, remoteTrack);
                  } else if (remoteTrack.trackPublication.kind === 'audio') {
                    audioTracks.push(remoteTrack);
                  }
                });

                // 모든 원격 참가자에 대해 VideoComponent 렌더링
                const allRemoteParticipants = Array.from(remoteParticipants);

                return [
                  // 모든 원격 참가자의 비디오 (트랙이 없어도 표시)
                  ...allRemoteParticipants.map((participantIdentity) => {
                    const videoTrack = videoTrackMap.get(participantIdentity);
                    const participantState = remoteParticipantStates.get(participantIdentity);
                    return (
                      <div key={`video-${participantIdentity}`} className="w-full h-full">
                        <VideoComponent
                          track={videoTrack?.trackPublication.videoTrack || null}
                          participantIdentity={participantIdentity}
                          isMicEnabled={participantState?.isMicEnabled ?? false}
                        />
                      </div>
                    );
                  }),
                  // 오디오 트랙들 렌더링 (항상 렌더링하여 화면 공유 중에도 음성 들림)
                  ...audioTracks.map((remoteTrack) => (
                    <AudioComponent
                      key={`audio-${remoteTrack.trackPublication.trackSid}`}
                      track={remoteTrack.trackPublication.audioTrack! as any}
                    />
                  )),
                ];
              })()}
            </div>
          )}
        </div>
      </div>

      {/* 연결 상태 표시 */}
      {!isConnected && (
        <div className="fixed top-4 right-4 px-4 py-3 bg-yellow-500 text-white rounded-lg font-medium z-50 shadow-lg">
          화상회의 연결 중...
        </div>
      )}

      {/* 주석 데이터 수신 상태 표시 */}
      {isReceivingData && (
        <div className="fixed bottom-20 right-4 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-bold z-50 shadow-lg">
          📡 주석 데이터 수신 중...
        </div>
      )}

      {/* 퇴실 확인 모달 */}
      <LeaveRoomModal
        isOpen={isLeaveModalOpen}
        onClose={handleCancelLeave}
        onConfirm={handleConfirmLeave}
        isLeaving={isLeaving}
      />

      {/* 화면 공유 제한 알림 */}
      {notification && notification.show && (
        <NotificationBox
          iconName="ExclamationTriangleIcon"
          titleText={notification.title}
          descriptionText={notification.message}
          notificationVariant={notification.type === 'warning' ? 'error' : notification.type}
          onClose={clearNotification}
        />
      )}
    </StudyRoomLayout>
  );
};

export default StudyRoomPage;
