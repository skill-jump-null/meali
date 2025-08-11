import React, { useEffect, useRef } from 'react';
import { LocalVideoTrack, RemoteVideoTrack } from 'livekit-client';

interface VideoComponentProps {
  track: LocalVideoTrack | RemoteVideoTrack;
  participantIdentity: string;
  local?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const VideoComponent: React.FC<VideoComponentProps> = ({
  track,
  participantIdentity,
  local = false,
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
        className="w-full h-full object-cover"
        autoPlay
        playsInline
        muted={local}
      />

      {/* 참가자 이름 표시 */}
      <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 text-white px-2 py-1 rounded text-sm">
        {participantIdentity} {local && '(나)'}
      </div>

      {/* 로컬 비디오일 경우 미러 효과 */}
      {local && (
        <style>{`
          video {
            transform: scaleX(-1);
          }
        `}</style>
      )}
    </div>
  );
};

export default VideoComponent;
