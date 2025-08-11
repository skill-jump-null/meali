import React, { useEffect, useRef, useState } from 'react';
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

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

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full bg-gray-900 rounded-lg overflow-hidden ${className}`}
      style={{
        ...style,
        height: isScreenShare ? '70vh' : '100%',
        border: isScreenShare ? '2px solid #06d362' : 'none',
      }}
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
        <div className="absolute top-2 left-2 bg-blue-600 bg-opacity-80 text-white px-3 py-1 rounded text-sm font-medium z-10">
          🖥️ {participantIdentity}님의 화면 공유
        </div>
      )}

      {/* 주석 모드일 때 오버레이 */}
      {onAnnotationMode && (
        <div className="absolute top-2 right-2 bg-green-600 bg-opacity-80 text-white px-3 py-1 rounded text-sm font-medium z-10">
          ✏️ 주석 모드
        </div>
      )}

      {/* 주석 캔버스나 다른 오버레이 컴포넌트 */}
      {onAnnotationMode && children && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-auto z-5">
          {children}
        </div>
      )}
    </div>
  );
};

export default ScreenShareComponent;
