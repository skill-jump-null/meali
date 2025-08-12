import { useState, useCallback, useEffect, useRef } from 'react';
import {
  LocalVideoTrack,
  RemoteVideoTrack,
  RemoteParticipant,
  RemoteTrack,
  RemoteTrackPublication,
  Room,
  RoomEvent,
  Track,
} from 'livekit-client';

import { LIVE_KIT_CONFIG, getToken } from '@/lib/livekit-config';

// 트랙 정보 타입
export interface TrackInfo {
  trackPublication: RemoteTrackPublication;
  participantIdentity: string;
}

// 회의실 연결 옵션
export interface MeetingRoomOptions {
  roomName: string;
  participantName: string;
}

export interface UseMeetingRoomReturn {
  // 연결 상태
  room: Room | undefined;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;

  // 트랙 상태
  localTrack: LocalVideoTrack | undefined;
  localScreenShareTrack: LocalVideoTrack | undefined;
  remoteTracks: TrackInfo[];
  screenShareTrack: TrackInfo | undefined;

  // 미디어 상태
  isCameraEnabled: boolean;
  isMicEnabled: boolean;
  isScreenSharing: boolean;

  // 액션 함수들
  joinRoom: (options: MeetingRoomOptions) => Promise<void>;
  leaveRoom: () => Promise<void>;
  toggleCamera: () => Promise<void>;
  toggleMicrophone: () => Promise<void>;
  toggleScreenShare: () => Promise<void>;

  // 유틸리티
  hasScreenShare: boolean;
  activeScreenShareTrack: LocalVideoTrack | RemoteVideoTrack | undefined;
  activeScreenShareIdentity: string | undefined;
}

export const useMeetingRoom = (): UseMeetingRoomReturn => {
  // 연결 상태
  const [room, setRoom] = useState<Room | undefined>(undefined);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 트랙 상태
  const [localTrack, setLocalTrack] = useState<LocalVideoTrack | undefined>(undefined);
  const [localScreenShareTrack, setLocalScreenShareTrack] = useState<LocalVideoTrack | undefined>(
    undefined,
  );
  const [remoteTracks, setRemoteTracks] = useState<TrackInfo[]>([]);
  const [screenShareTrack, setScreenShareTrack] = useState<TrackInfo | undefined>(undefined);

  // 미디어 상태
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // 참가자 정보 저장
  const participantNameRef = useRef<string>('');

  // 방 나가기 (joinRoom보다 먼저 정의)
  const leaveRoom = useCallback(async () => {
    try {
      if (room) {
        await room.disconnect();
      }
    } catch (error) {
      console.error('방 나가기 오류:', error);
    } finally {
      setRoom(undefined);
      setLocalTrack(undefined);
      setLocalScreenShareTrack(undefined);
      setRemoteTracks([]);
      setScreenShareTrack(undefined);
      setIsScreenSharing(false);
      setIsConnected(false);
      setError(null);
    }
  }, [room]);

  // 방 입장
  const joinRoom = useCallback(
    async (options: MeetingRoomOptions) => {
      try {
        setIsConnecting(true);
        setError(null);
        participantNameRef.current = options.participantName;

        const newRoom = new Room();
        setRoom(newRoom);

        // 로컬 트랙 발행 이벤트 (화면 공유 트랙 감지)
        newRoom.on(RoomEvent.LocalTrackPublished, (publication) => {
          if (publication.source === Track.Source.ScreenShare && publication.videoTrack) {
            setLocalScreenShareTrack(publication.videoTrack);
          }
        });

        // 로컬 트랙 해제 이벤트 (화면 공유 중지 감지)
        newRoom.on(RoomEvent.LocalTrackUnpublished, (publication) => {
          if (publication.source === Track.Source.ScreenShare) {
            setLocalScreenShareTrack(undefined);
          }
        });

        // 트랙 구독 이벤트
        newRoom.on(
          RoomEvent.TrackSubscribed,
          (
            _track: RemoteTrack,
            publication: RemoteTrackPublication,
            participant: RemoteParticipant,
          ) => {
            const trackInfo = {
              trackPublication: publication,
              participantIdentity: participant.identity,
            };

            if (publication.source === Track.Source.ScreenShare) {
              setScreenShareTrack(trackInfo);
            } else {
              setRemoteTracks((prev) => [...prev, trackInfo]);
            }
          },
        );

        // 트랙 구독 해제 이벤트
        newRoom.on(
          RoomEvent.TrackUnsubscribed,
          (_track: RemoteTrack, publication: RemoteTrackPublication) => {
            if (publication.source === Track.Source.ScreenShare) {
              setScreenShareTrack(undefined);
            } else {
              setRemoteTracks((prev) =>
                prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid),
              );
            }
          },
        );

        // 연결 - meet.ts의 connectToMeetingRoom 함수 사용
        const { connectToMeetingRoom } = await import('@/api/meet');
        console.log('LiveKit 서버 연결 시도 (useMeetingRoom):', LIVE_KIT_CONFIG.LIVEKIT_URL);
        await connectToMeetingRoom(newRoom, options);

        await newRoom.localParticipant.enableCameraAndMicrophone();

        // 로컬 비디오 트랙 설정
        const videoTrack = Array.from(newRoom.localParticipant.videoTrackPublications.values())[0]
          ?.videoTrack;
        setLocalTrack(videoTrack);

        setIsConnected(true);
      } catch (error) {
        console.error('방 입장 오류:', error);
        setError((error as Error).message);
        await leaveRoom();
      } finally {
        setIsConnecting(false);
      }
    },
    [leaveRoom],
  );

  // 카메라 토글
  const toggleCamera = useCallback(async () => {
    if (!room) return;
    try {
      await room.localParticipant.setCameraEnabled(!isCameraEnabled);
      setIsCameraEnabled(!isCameraEnabled);
    } catch (error) {
      console.error('카메라 토글 오류:', error);
      setError((error as Error).message);
    }
  }, [room, isCameraEnabled]);

  // 마이크 토글
  const toggleMicrophone = useCallback(async () => {
    if (!room) return;
    try {
      await room.localParticipant.setMicrophoneEnabled(!isMicEnabled);
      setIsMicEnabled(!isMicEnabled);
    } catch (error) {
      console.error('마이크 토글 오류:', error);
      setError((error as Error).message);
    }
  }, [room, isMicEnabled]);

  // 화면 공유 토글
  const toggleScreenShare = useCallback(async () => {
    if (!room) return;
    try {
      await room.localParticipant.setScreenShareEnabled(!isScreenSharing);
      setIsScreenSharing(!isScreenSharing);
    } catch (error) {
      console.error('화면 공유 오류:', error);
      setError((error as Error).message);
    }
  }, [room, isScreenSharing]);

  // 유틸리티 값들
  const hasScreenShare = Boolean(screenShareTrack || localScreenShareTrack);
  const activeScreenShareTrack =
    localScreenShareTrack || screenShareTrack?.trackPublication.videoTrack;
  const activeScreenShareIdentity = localScreenShareTrack
    ? participantNameRef.current
    : screenShareTrack?.participantIdentity;

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      if (room) {
        room.disconnect();
      }
    };
  }, [room]);

  return {
    // 연결 상태
    room,
    isConnected,
    isConnecting,
    error,

    // 트랙 상태
    localTrack,
    localScreenShareTrack,
    remoteTracks,
    screenShareTrack,

    // 미디어 상태
    isCameraEnabled,
    isMicEnabled,
    isScreenSharing,

    // 액션 함수들
    joinRoom,
    leaveRoom,
    toggleCamera,
    toggleMicrophone,
    toggleScreenShare,

    // 유틸리티
    hasScreenShare,
    activeScreenShareTrack,
    activeScreenShareIdentity,
  };
};
