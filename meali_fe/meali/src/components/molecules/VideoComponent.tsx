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
      className={`relative w-full h-full bg-gray-800 rounded-lg overflow-hidden ${className}`}
      style={style}
      id={`camera-${participantIdentity}`}
    >
      <div className="absolute bottom-2 left-2 bg-black/60 text-white px-2 py-1 rounded text-sm font-medium z-10">
        <p className="m-0">
          {participantIdentity} {local && '(You)'}
        </p>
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
