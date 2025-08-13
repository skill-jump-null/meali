import React, { useEffect, useRef, useState } from 'react';
import { LocalVideoTrack, RemoteVideoTrack } from 'livekit-client';
import Icon from '../atoms/Icon';

interface VideoComponentProps {
  track: LocalVideoTrack | RemoteVideoTrack | null | undefined;
  participantIdentity: string;
  local?: boolean;
  isMicEnabled?: boolean;
  compact?: boolean; // 상단 패널용 컴팩트 모드
  className?: string;
  style?: React.CSSProperties;
}

const VideoComponent: React.FC<VideoComponentProps> = ({
  track,
  participantIdentity,
  local = false,
  isMicEnabled = true,
  compact = false,
  className = '',
  style = {},
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);

  useEffect(() => {
    if (videoRef.current && track) {
      track.attach(videoRef.current);
      setIsVideoEnabled(true);
    } else {
      setIsVideoEnabled(false);
    }

    return () => {
      if (track) {
        track.detach();
      }
    };
  }, [track]);

  // 비디오 스트림 상태 감지
  useEffect(() => {
    if (!track) {
      setIsVideoEnabled(false);
      return;
    }

    const checkVideoEnabled = () => {
      setIsVideoEnabled(track.isMuted !== true && track.mediaStreamTrack?.enabled !== false);
    };

    // 초기 상태 체크
    checkVideoEnabled();

    // 트랙 상태 변경 감지
    const handleMuteChanged = () => {
      checkVideoEnabled();
    };

    track.on('muted', handleMuteChanged);
    track.on('unmuted', handleMuteChanged);

    return () => {
      track.off('muted', handleMuteChanged);
      track.off('unmuted', handleMuteChanged);
    };
  }, [track]);

  return (
    <div
      className={`relative w-full ${
        compact ? 'h-full' : 'aspect-video'
      } bg-stroke rounded-lg overflow-hidden ${className}`}
      style={compact ? style : { minHeight: '200px', maxHeight: '400px', ...style }}
      id={`camera-${participantIdentity}`}
    >
      {/* 비디오가 꺼져있을 때 표시 */}
      {!isVideoEnabled && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon
            iconName="VideoCameraSlashIcon"
            iconSize={compact ? 'md' : 'lg'}
            iconWeight="normal"
            className={`${compact ? 'w-6 h-6' : 'w-8 h-8'}`}
          />
        </div>
      )}

      {/* 상단 정보 바 */}
      <div
        className={`absolute ${compact ? 'top-1 right-1' : 'top-2 right-2'} bg-black/60 text-white ${compact ? 'px-2 py-0.5' : 'px-3 py-1'} rounded-full ${compact ? 'text-sm' : 'text-sm'} font-medium z-10 flex items-center gap-1`}
      >
        <p>
          {compact
            ? participantIdentity.slice(0, 8) + (participantIdentity.length > 8 ? '...' : '')
            : participantIdentity}
        </p>
        {/* 마이크 상태 아이콘 */}
        <Icon
          iconName={isMicEnabled ? 'MicrophoneIcon' : 'NoSymbolIcon'}
          iconSize="sm"
          iconWeight="normal"
          className={`${compact ? 'w-2 h-2' : 'w-3 h-3'} ${isMicEnabled ? 'text-green-300' : 'text-rose-300'}`}
        />
      </div>

      {/* 비디오 엘리먼트 */}
      <video
        ref={videoRef}
        id={track?.sid}
        className={`w-full h-full object-cover ${local ? 'scale-x-[-1]' : ''} ${
          !isVideoEnabled ? 'opacity-0' : 'opacity-100'
        }`}
        autoPlay
        playsInline
        muted={local}
      />
    </div>
  );
};

export default VideoComponent;
