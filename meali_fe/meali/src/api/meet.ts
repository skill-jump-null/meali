import {
  LocalVideoTrack,
  RemoteParticipant,
  RemoteTrack,
  RemoteTrackPublication,
  Room,
  RoomEvent,
} from 'livekit-client';
import { LIVE_KIT_CONFIG } from '@/lib/livekit-config';
import { apiPost } from '@/api/request';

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

// 토큰 요청 API
export const getMeetingToken = async (
  roomName: string,
  participantName: string,
): Promise<string> => {
  try {
    console.log('토큰 요청 시작:', { roomName, participantName });

    const response = await apiPost('/api/meeting/token', {
      roomName,
      participantName,
    });

    console.log('apiPost 응답:', response);
    console.log('응답 타입:', typeof response);

    if (response === undefined) {
      throw new Error('서버 응답이 undefined입니다');
    }

    const token = response.token;

    if (!token) {
      console.log('토큰이 없음. 응답 전체:', response);
      console.log('응답 키들:', response ? Object.keys(response) : 'response is null/undefined');
      throw new Error('토큰 필드를 찾을 수 없음');
    }

    return token;
  } catch (error) {
    console.error('Meeting token request failed:', error);
    throw new Error(`토큰 요청 실패: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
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
  console.log('회의실 연결 시작:', options);

  const token = await getMeetingToken(options.roomName, options.participantName);
  console.log('사용할 토큰:', token);

  const livekitUrl = LIVE_KIT_CONFIG.LIVEKIT_URL;
  console.log('LiveKit 서버 연결 시도:', livekitUrl);

  try {
    console.log('LiveKit connect() 호출 중...');
    await room.connect(livekitUrl, token);
    console.log('LiveKit 서버 연결 성공!');

    // 연결 성공 시 카메라/마이크 활성화 시도
    try {
      console.log('카메라/마이크 활성화 시도...');
      await room.localParticipant.enableCameraAndMicrophone();
      console.log('카메라/마이크 활성화 성공');
    } catch (mediaError) {
      console.warn('카메라/마이크 활성화 실패 (사용자 권한 필요):', mediaError);
      // 미디어 활성화 실패해도 연결은 유지
    }

    console.log('회의실 연결 완료');
  } catch (error) {
    console.error('LiveKit 연결 실패:', error);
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
