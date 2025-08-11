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
import {
  createMeetingRoom,
  connectToMeetingRoom,
  disconnectFromMeetingRoom,
  toggleScreenShare as apiToggleScreenShare,
  toggleCamera as apiToggleCamera,
  toggleMicrophone as apiToggleMicrophone,
  getLocalVideoTrack,
  setupRoomEventListeners,
  cleanupRoomEventListeners,
  TrackInfo,
  MeetingRoomOptions,
} from '@/api/meet';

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

  // 방 입장
  const joinRoom = useCallback(async (options: MeetingRoomOptions) => {
    try {
      setIsConnecting(true);
      setError(null);
      participantNameRef.current = options.participantName;

      const newRoom = createMeetingRoom();
      setRoom(newRoom);

      // 이벤트 리스너 설정
      setupRoomEventListeners(newRoom, {
        onLocalTrackPublished: (publication) => {
          if (publication.source === Track.Source.ScreenShare && publication.videoTrack) {
            setLocalScreenShareTrack(publication.videoTrack);
          }
        },
        onLocalTrackUnpublished: (publication) => {
          if (publication.source === Track.Source.ScreenShare) {
            setLocalScreenShareTrack(undefined);
          }
        },
        onTrackSubscribed: (
          track: RemoteTrack,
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
        onTrackUnsubscribed: (track: RemoteTrack, publication: RemoteTrackPublication) => {
          if (publication.source === Track.Source.ScreenShare) {
            setScreenShareTrack(undefined);
          } else {
            setRemoteTracks((prev) =>
              prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid),
            );
          }
        },
      });

      // 연결
      await connectToMeetingRoom(newRoom, options);

      // 로컬 비디오 트랙 설정
      const videoTrack = getLocalVideoTrack(newRoom);
      setLocalTrack(videoTrack);

      setIsConnected(true);
    } catch (error) {
      console.error('방 입장 오류:', error);
      setError((error as Error).message);
      await leaveRoom();
    } finally {
      setIsConnecting(false);
    }
  }, []);

  // 방 나가기
  const leaveRoom = useCallback(async () => {
    try {
      if (room) {
        cleanupRoomEventListeners(room);
        await disconnectFromMeetingRoom(room);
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

  // 카메라 토글
  const toggleCamera = useCallback(async () => {
    if (!room) return;

    try {
      const newState = await apiToggleCamera(room, isCameraEnabled);
      setIsCameraEnabled(newState);
    } catch (error) {
      console.error('카메라 토글 오류:', error);
      setError((error as Error).message);
    }
  }, [room, isCameraEnabled]);

  // 마이크 토글
  const toggleMicrophone = useCallback(async () => {
    if (!room) return;

    try {
      const newState = await apiToggleMicrophone(room, isMicEnabled);
      setIsMicEnabled(newState);
    } catch (error) {
      console.error('마이크 토글 오류:', error);
      setError((error as Error).message);
    }
  }, [room, isMicEnabled]);

  // 화면 공유 토글
  const toggleScreenShare = useCallback(async () => {
    if (!room) return;

    try {
      const newState = await apiToggleScreenShare(room, isScreenSharing);
      setIsScreenSharing(newState);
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
        leaveRoom();
      }
    };
  }, []);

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
