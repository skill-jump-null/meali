import {
  LocalVideoTrack,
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

// 토큰 요청 API (기존 함수를 래핑)
export const getMeetingToken = async (
  roomName: string,
  participantName: string,
): Promise<string> => {
  return getToken(roomName, participantName);
};

// LiveKit Room 생성 및 초기 설정
export const createMeetingRoom = (): Room => {
  return new Room();
};

// 회의실 연결
export const connectToMeetingRoom = async (
  room: Room,
  options: MeetingRoomOptions,
): Promise<void> => {
  try {
    const token = await getMeetingToken(options.roomName, options.participantName);
    await room.connect(LIVE_KIT_CONFIG.LIVEKIT_URL, token);
    await room.localParticipant.enableCameraAndMicrophone();
  } catch (error) {
    console.error('회의실 연결 오류:', error);
    throw error;
  }
};

// 회의실 연결 해제
export const disconnectFromMeetingRoom = async (room: Room): Promise<void> => {
  try {
    await room.disconnect();
  } catch (error) {
    console.error('회의실 연결 해제 오류:', error);
    throw error;
  }
};

// 화면 공유 토글
export const toggleScreenShare = async (
  room: Room,
  isCurrentlySharing: boolean,
): Promise<boolean> => {
  try {
    await room.localParticipant.setScreenShareEnabled(!isCurrentlySharing);
    return !isCurrentlySharing;
  } catch (error) {
    console.error('화면 공유 오류:', error);
    throw error;
  }
};

// 카메라 토글
export const toggleCamera = async (room: Room, isCurrentlyEnabled: boolean): Promise<boolean> => {
  try {
    await room.localParticipant.setCameraEnabled(!isCurrentlyEnabled);
    return !isCurrentlyEnabled;
  } catch (error) {
    console.error('카메라 토글 오류:', error);
    throw error;
  }
};

// 마이크 토글
export const toggleMicrophone = async (
  room: Room,
  isCurrentlyEnabled: boolean,
): Promise<boolean> => {
  try {
    await room.localParticipant.setMicrophoneEnabled(!isCurrentlyEnabled);
    return !isCurrentlyEnabled;
  } catch (error) {
    console.error('마이크 토글 오류:', error);
    throw error;
  }
};

// 로컬 비디오 트랙 가져오기
export const getLocalVideoTrack = (room: Room): LocalVideoTrack | undefined => {
  const videoTrack = Array.from(room.localParticipant.videoTrackPublications.values())[0]
    ?.videoTrack;
  return videoTrack;
};

// Room 이벤트 리스너 설정 헬퍼
export const setupRoomEventListeners = (
  room: Room,
  callbacks: {
    onLocalTrackPublished?: (publication: any) => void;
    onLocalTrackUnpublished?: (publication: any) => void;
    onTrackSubscribed?: (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant,
    ) => void;
    onTrackUnsubscribed?: (track: RemoteTrack, publication: RemoteTrackPublication) => void;
  },
) => {
  if (callbacks.onLocalTrackPublished) {
    room.on(RoomEvent.LocalTrackPublished, callbacks.onLocalTrackPublished);
  }

  if (callbacks.onLocalTrackUnpublished) {
    room.on(RoomEvent.LocalTrackUnpublished, callbacks.onLocalTrackUnpublished);
  }

  if (callbacks.onTrackSubscribed) {
    room.on(RoomEvent.TrackSubscribed, callbacks.onTrackSubscribed);
  }

  if (callbacks.onTrackUnsubscribed) {
    room.on(RoomEvent.TrackUnsubscribed, callbacks.onTrackUnsubscribed);
  }
};

// Room 이벤트 리스너 정리
export const cleanupRoomEventListeners = (room: Room) => {
  room.removeAllListeners();
};
