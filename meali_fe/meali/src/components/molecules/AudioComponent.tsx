import React, { useEffect, useRef } from 'react';
import { LocalAudioTrack, RemoteAudioTrack } from 'livekit-client';

interface AudioComponentProps {
  track: LocalAudioTrack | RemoteAudioTrack;
}

const AudioComponent: React.FC<AudioComponentProps> = ({ track }) => {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current && track) {
      track.attach(audioRef.current);
    }

    return () => {
      if (track) {
        track.detach();
      }
    };
  }, [track]);

  return (
    <audio
      ref={audioRef}
      autoPlay
      playsInline
      style={{ display: 'none' }} // 오디오는 UI가 필요 없음
    />
  );
};

export default AudioComponent;
