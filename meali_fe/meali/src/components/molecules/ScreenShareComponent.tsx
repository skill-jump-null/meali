import React, { useEffect, useRef } from 'react';
import { LocalVideoTrack, RemoteVideoTrack } from 'livekit-client';

interface ScreenShareComponentProps {
  track: LocalVideoTrack | RemoteVideoTrack;
  participantIdentity: string;
  isScreenShare?: boolean;
  onAnnotationMode?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const ScreenShareComponent: React.FC<ScreenShareComponentProps> = ({
  track,
  participantIdentity,
  isScreenShare = false,
  onAnnotationMode = false,
  children,
  className = '',
  style = {},
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && track) {
      track.attach(videoRef.current);
    }

    return () => {
      if (track) {
        track.detach();
      }
    };
  }, [track]);

  return (
    <div
      className={`relative w-full h-full bg-gray-900 rounded-lg overflow-hidden ${className}`}
      style={style}
    >
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        autoPlay
        playsInline
        muted={false}
      />

      {/* 화면 공유 상태 표시 */}
      {isScreenShare && (
        <div className="absolute top-2 left-2 bg-blue-600 bg-opacity-80 text-white px-3 py-1 rounded text-sm font-medium">
          🖥️ {participantIdentity}님의 화면 공유
        </div>
      )}

      {/* 주석 모드일 때 오버레이 */}
      {onAnnotationMode && (
        <div className="absolute top-2 right-2 bg-green-600 bg-opacity-80 text-white px-3 py-1 rounded text-sm font-medium">
          ✏️ 주석 모드
        </div>
      )}

      {/* 주석 캔버스나 다른 오버레이 컴포넌트 */}
      {children}
    </div>
  );
};

export default ScreenShareComponent;
