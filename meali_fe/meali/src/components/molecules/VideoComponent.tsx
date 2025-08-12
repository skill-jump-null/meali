import React, { useEffect, useRef } from 'react';
import { LocalVideoTrack, RemoteVideoTrack } from 'livekit-client';
import Icon from '../atoms/Icon';

interface VideoComponentProps {
  track: LocalVideoTrack | RemoteVideoTrack;
  participantIdentity: string;
  local?: boolean;
  isMicEnabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const VideoComponent: React.FC<VideoComponentProps> = ({
  track,
  participantIdentity,
  local = false,
  isMicEnabled = true,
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
      className={`relative w-full h-full bg-gray-800 rounded-lg overflow-hidden ${className}`}
      style={style}
      id={`camera-${participantIdentity}`}
    >
      <div className="absolute top-2 right-2 bg-dark/80 text-white p-2 rounded text-sm font-medium z-10 flex items-center gap-1">
        <p>{participantIdentity}</p>
        {/* 마이크 상태 아이콘 */}
        <Icon
          iconName={isMicEnabled ? 'MicrophoneIcon' : 'NoSymbolIcon'}
          iconSize="sm"
          iconWeight="normal"
          className={`w-3 h-3 ${isMicEnabled ? 'text-green-300' : 'text-rose-300'}`}
        />
      </div>
      <video
        ref={videoRef}
        id={track.sid}
        className={`w-full h-full object-cover ${local ? 'scale-x-[-1]' : ''}`}
        autoPlay
        playsInline
        muted={local}
      />
    </div>
  );
};

export default VideoComponent;
