import React, { useState } from 'react';
import clsx from 'clsx';
import IconButton from '../molecules/IconButton';
import AvatarGroup, { Participant } from '../organisms/AvatarGroup';
import VideoComponent from '../molecules/VideoComponent';
import AudioComponent from '../molecules/AudioComponent';
import Icon from '../atoms/Icon';

export interface VideoTrack {
  trackPublication: {
    trackSid: string;
    kind: 'video' | 'audio';
    videoTrack?: any;
    audioTrack?: any;
  };
  participantIdentity: string;
}

export interface StudyRoomLayoutProps {
  children: React.ReactNode;
  participants?: Participant[];
  onScreenShare?: () => void;
  onMicToggle?: () => void;
  onCameraToggle?: () => void;
  onLeaveRoom?: () => void;
  onAnnotationToggle?: () => void;
  onClearAnnotations?: () => void;
  isMicOn?: boolean;
  isCameraOn?: boolean;
  isScreenSharing?: boolean;
  isAnnotationOn?: boolean;
  hasScreenShare?: boolean;
  localTrack?: any;
  remoteTracks?: VideoTrack[];
  remoteParticipantStates?: Map<string, { isCameraEnabled: boolean; isMicEnabled: boolean }>;
  user?: { name: string };
  className?: string;
}

const StudyRoomLayout: React.FC<StudyRoomLayoutProps> = ({
  children,
  participants = [],
  onScreenShare,
  onMicToggle,
  onCameraToggle,
  onLeaveRoom,
  onAnnotationToggle,
  onClearAnnotations,
  isMicOn = true,
  isCameraOn = true,
  isScreenSharing = false,
  isAnnotationOn = false,
  hasScreenShare = false,
  localTrack,
  remoteTracks = [],
  remoteParticipantStates = new Map(),
  user,
  className,
}) => {
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isVideosPanelCollapsed, setIsVideosPanelCollapsed] = useState(false);
  const maxVisibleVideos = 5;

  // 모든 트랙을 합침 (로컬 + 리모트 비디오만, 화면 공유 모드에서는 오디오 제외)
  const allTracks = React.useMemo(() => {
    const tracks = [];

    // 로컬 비디오 항상 추가 (카메라가 없어도 표시)
    tracks.push({
      type: 'local',
      track: localTrack || null, // localTrack이 없어도 null로 표시
      participantIdentity: user?.name || '나',
      isLocal: true,
      trackType: 'video',
      isCameraEnabled: isCameraOn,
      isMicEnabled: isMicOn,
    });

    // 리모트 트랙들 추가
    remoteTracks.forEach((remoteTrack) => {
      const participantState = remoteParticipantStates.get(remoteTrack.participantIdentity) || {
        isCameraEnabled: false,
        isMicEnabled: false,
      };

      if (remoteTrack.trackPublication.kind === 'video') {
        tracks.push({
          type: 'remote',
          track: remoteTrack.trackPublication.videoTrack,
          participantIdentity: remoteTrack.participantIdentity,
          isLocal: false,
          trackType: 'video',
          isCameraEnabled: participantState.isCameraEnabled,
          isMicEnabled: participantState.isMicEnabled,
        });
      }
      // 오디오 트랙은 상단 패널에 표시하지 않음 (StudyRoomPage에서 직접 처리)
    });

    return tracks;
  }, [
    localTrack,
    remoteTracks,
    user?.name,
    hasScreenShare,
    isCameraOn,
    isMicOn,
    remoteParticipantStates,
  ]);

  // 현재 보여줄 트랙들
  const visibleTracks = allTracks.slice(currentVideoIndex, currentVideoIndex + maxVisibleVideos);

  const canGoLeft = currentVideoIndex > 0;
  const canGoRight = currentVideoIndex + maxVisibleVideos < allTracks.length;

  const handlePrevious = () => {
    if (canGoLeft) {
      setCurrentVideoIndex(Math.max(0, currentVideoIndex - 1));
    }
  };

  const handleNext = () => {
    if (canGoRight) {
      setCurrentVideoIndex(Math.min(allTracks.length - maxVisibleVideos, currentVideoIndex + 1));
    }
  };

  const toggleVideosPanel = () => {
    setIsVideosPanelCollapsed(!isVideosPanelCollapsed);
  };
  return (
    <div className={clsx('min-h-screen bg-background flex flex-col', className)}>
      {/* 상단 참여자 영역 */}
      <div
        className={clsx(
          'transition-all duration-300 ease-in-out overflow-hidden',
          !hasScreenShare || allTracks.length === 0
            ? 'h-0'
            : isVideosPanelCollapsed
              ? 'h-10'
              : 'h-44',
        )}
      >
        {hasScreenShare && allTracks.length > 0 && (
          <div className="h-full flex flex-col">
            {/* 비디오 패널 */}
            {!isVideosPanelCollapsed && (
              <div className="flex-1 flex justify-center items-center px-4 pt-2">
                <div className="flex items-center gap-2 w-full max-w-6xl">
                  {/* 왼쪽 화살표 - 필요할 때만 표시 */}
                  {allTracks.length > maxVisibleVideos && (
                    <button
                      onClick={handlePrevious}
                      disabled={!canGoLeft}
                      className={clsx(
                        'p-2 rounded-full transition-all',
                        canGoLeft
                          ? 'bg-white shadow-md hover:bg-gray-50 text-gray-700'
                          : 'bg-gray-100 text-gray-300 cursor-not-allowed',
                      )}
                    >
                      <Icon
                        iconName="ChevronLeftIcon"
                        iconSize="sm"
                        iconWeight="normal"
                        className="w-5 h-5"
                      />
                    </button>
                  )}

                  {/* 트랙 그리드 */}
                  <div className="flex gap-2 flex-1 justify-center">
                    {visibleTracks.map((trackItem, index) => (
                      <div
                        key={`${trackItem.type}-${trackItem.participantIdentity}-${index}`}
                        className="relative w-40 h-32 rounded-lg overflow-hidden shadow-md bg-gray-100"
                      >
                        {trackItem.trackType === 'video' ? (
                          <VideoComponent
                            track={trackItem.track}
                            participantIdentity={trackItem.participantIdentity}
                            local={trackItem.isLocal}
                            isMicEnabled={trackItem.isMicEnabled}
                            compact={true}
                          />
                        ) : (
                          // 오디오 트랙 표시 (화면 공유 모드가 아닐 때만)
                          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                            <AudioComponent track={trackItem.track} />
                            <Icon
                              iconName="SpeakerWaveIcon"
                              iconSize="lg"
                              iconWeight="normal"
                              className="text-white"
                            />
                          </div>
                        )}
                        {/* 참여자 이름 오버레이 - 오디오 트랙에만 표시 */}
                        {trackItem.trackType === 'audio' && (
                          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs px-2 py-1 truncate">
                            {trackItem.participantIdentity} (음성)
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* 오른쪽 화살표 - 필요할 때만 표시 */}
                  {allTracks.length > maxVisibleVideos && (
                    <button
                      onClick={handleNext}
                      disabled={!canGoRight}
                      className={clsx(
                        'p-2 rounded-full transition-all',
                        canGoRight
                          ? 'bg-white shadow-md hover:bg-gray-50 text-gray-700'
                          : 'bg-gray-100 text-gray-300 cursor-not-allowed',
                      )}
                    >
                      <Icon
                        iconName="ChevronRightIcon"
                        iconSize="sm"
                        iconWeight="normal"
                        className="w-5 h-5"
                      />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 토글 버튼 - 비디오 박스들 아래에 위치 */}
            <div className="flex justify-center p-2">
              <button
                onClick={toggleVideosPanel}
                className="w-16 h-6 bg-white rounded-full flex items-center justify-center hover:bg-gray-50 shadow-md transition-all duration-300 ease-out"
                aria-label={isVideosPanelCollapsed ? '비디오 패널 열기' : '비디오 패널 닫기'}
              >
                <Icon
                  iconName={isVideosPanelCollapsed ? 'ChevronDownIcon' : 'ChevronUpIcon'}
                  iconSize="sm"
                  iconWeight="normal"
                  className="w-4 h-4 text-gray-500"
                />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 메인 컨텐츠 영역 */}
      <div className="flex-1 bg-background h-full flex items-center justify-center">{children}</div>

      {/* 하단 컨트롤 버튼 영역 */}
      <div className="flex justify-between items-center px-4 py-2">
        {/* 왼쪽: 주석 관련 버튼들 */}
        <div className="flex items-center gap-3">
          {hasScreenShare && (
            <>
              {/* 주석 버튼 */}
              <IconButton
                iconName="PaintBrushIcon"
                buttonVariant={isAnnotationOn ? 'orange' : 'outline'}
                buttonSize="sm"
                iconWeight="normal"
                onClick={onAnnotationToggle}
                className="w-20 whitespace-nowrap"
              >
                주석
              </IconButton>
            </>
          )}
        </div>

        {/* 오른쪽: 기본 컨트롤 버튼들 */}
        <div className="flex items-center gap-3">
          {/* 화면 공유 버튼 */}
          <IconButton
            iconName="ComputerDesktopIcon"
            buttonVariant={isScreenSharing ? 'filled' : 'default'}
            buttonSize="sm"
            iconWeight="normal"
            onClick={onScreenShare}
            className="w-20 whitespace-nowrap"
          >
            {isScreenSharing ? 'OFF' : 'ON'}
          </IconButton>

          {/* 카메라 버튼 */}
          <IconButton
            iconName={isCameraOn ? 'VideoCameraIcon' : 'VideoCameraSlashIcon'}
            buttonVariant={isCameraOn ? 'filled' : 'default'}
            buttonSize="sm"
            iconWeight="normal"
            onClick={onCameraToggle}
            className="w-20 whitespace-nowrap"
          >
            {isCameraOn ? 'ON' : 'OFF'}
          </IconButton>

          {/* 마이크 버튼 */}
          <IconButton
            iconName={isMicOn ? 'MicrophoneIcon' : 'NoSymbolIcon'}
            buttonVariant={isMicOn ? 'filled' : 'default'}
            buttonSize="sm"
            iconWeight="normal"
            onClick={onMicToggle}
            className="w-20 whitespace-nowrap"
          >
            {isMicOn ? 'ON' : 'OFF'}
          </IconButton>

          {/* 나가기 버튼 */}
          <IconButton
            iconName="ArrowRightOnRectangleIcon"
            buttonVariant="default"
            buttonSize="sm"
            iconWeight="normal"
            onClick={onLeaveRoom}
            className="w-20 whitespace-nowrap"
          >
            퇴실
          </IconButton>
        </div>
      </div>
    </div>
  );
};

export default StudyRoomLayout;
