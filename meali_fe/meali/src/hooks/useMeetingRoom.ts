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

  // 참가자 정보
  remoteParticipants: Set<string>;
  remoteParticipantStates: Map<string, { isCameraEnabled: boolean; isMicEnabled: boolean }>;

  // 미디어 상태
  isCameraEnabled: boolean;
  isMicEnabled: boolean;
  isScreenSharing: boolean;

  // 알림 상태
  notification: {
    show: boolean;
    title: string;
    message: string;
    type: 'info' | 'error' | 'success' | 'warning';
  } | null;

  // 액션 함수들
  joinRoom: (options: MeetingRoomOptions) => Promise<void>;
  leaveRoom: () => Promise<void>;
  toggleCamera: () => Promise<void>;
  toggleMicrophone: () => Promise<void>;
  toggleScreenShare: () => Promise<void>;
  clearNotification: () => void;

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

  // 참가자 상태
  const [remoteParticipants, setRemoteParticipants] = useState<Set<string>>(new Set());
  const [remoteParticipantStates, setRemoteParticipantStates] = useState<
    Map<string, { isCameraEnabled: boolean; isMicEnabled: boolean }>
  >(new Map());

  // 미디어 상태
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // 알림 상태
  const [notification, setNotification] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: 'info' | 'error' | 'success' | 'warning';
  } | null>(null);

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
      setRemoteParticipants(new Set());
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

        // 로컬 트랙 발행 이벤트
        newRoom.on(RoomEvent.LocalTrackPublished, (publication) => {
          if (publication.source === Track.Source.ScreenShare && publication.videoTrack) {
            setLocalScreenShareTrack(publication.videoTrack);
          } else if (publication.source === Track.Source.Camera && publication.videoTrack) {
            setLocalTrack(publication.videoTrack);
            setIsCameraEnabled(true);
          } else if (publication.source === Track.Source.Microphone) {
            setIsMicEnabled(true);
          }
        });

        // 로컬 트랙 해제 이벤트
        newRoom.on(RoomEvent.LocalTrackUnpublished, (publication) => {
          if (publication.source === Track.Source.ScreenShare) {
            setLocalScreenShareTrack(undefined);
          } else if (publication.source === Track.Source.Camera) {
            setLocalTrack(undefined);
            setIsCameraEnabled(false);
          } else if (publication.source === Track.Source.Microphone) {
            setIsMicEnabled(false);
          }
        });

        // 참가자 연결/해제 이벤트
        newRoom.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
          setRemoteParticipants((prev) => new Set([...prev, participant.identity]));

          // 새 참가자의 초기 상태 설정
          setRemoteParticipantStates((prev) => {
            const newStates = new Map(prev);
            newStates.set(participant.identity, {
              isCameraEnabled: false,
              isMicEnabled: false,
            });
            return newStates;
          });

          // 기존 트랙 상태 확인 및 업데이트
          participant.trackPublications.forEach((publication) => {
            if (publication.kind === 'video' && publication.track) {
              setRemoteParticipantStates((prev) => {
                const newStates = new Map(prev);
                const currentState = newStates.get(participant.identity) || {
                  isCameraEnabled: false,
                  isMicEnabled: false,
                };
                currentState.isCameraEnabled = true;
                newStates.set(participant.identity, currentState);
                return newStates;
              });
            } else if (publication.kind === 'audio' && publication.track) {
              setRemoteParticipantStates((prev) => {
                const newStates = new Map(prev);
                const currentState = newStates.get(participant.identity) || {
                  isCameraEnabled: false,
                  isMicEnabled: false,
                };
                currentState.isMicEnabled = true;
                newStates.set(participant.identity, currentState);
                return newStates;
              });
            }
          });
        });

        newRoom.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
          setRemoteParticipants((prev) => {
            const newSet = new Set(prev);
            newSet.delete(participant.identity);
            return newSet;
          });

          // 참가자 상태도 제거
          setRemoteParticipantStates((prev) => {
            const newStates = new Map(prev);
            newStates.delete(participant.identity);
            return newStates;
          });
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
              // 참가자 상태 업데이트
              setRemoteParticipantStates((prev) => {
                const newStates = new Map(prev);
                const currentState = newStates.get(participant.identity) || {
                  isCameraEnabled: false,
                  isMicEnabled: false,
                };

                if (publication.kind === 'video') {
                  currentState.isCameraEnabled = true;
                } else if (publication.kind === 'audio') {
                  currentState.isMicEnabled = true;
                }

                newStates.set(participant.identity, currentState);
                return newStates;
              });

              setRemoteTracks((prev) => {
                // 같은 참가자의 같은 종류 트랙이 이미 있는지 확인
                const existingIndex = prev.findIndex(
                  (track) =>
                    track.participantIdentity === participant.identity &&
                    track.trackPublication.kind === publication.kind,
                );

                if (existingIndex >= 0) {
                  // 기존 트랙을 새 트랙으로 교체
                  const newTracks = [...prev];
                  newTracks[existingIndex] = trackInfo;
                  return newTracks;
                } else {
                  // 새 트랙 추가
                  return [...prev, trackInfo];
                }
              });
            }
          },
        );

        // 트랙 구독 해제 이벤트
        newRoom.on(
          RoomEvent.TrackUnsubscribed,
          (
            _track: RemoteTrack,
            publication: RemoteTrackPublication,
            participant: RemoteParticipant,
          ) => {
            if (publication.source === Track.Source.ScreenShare) {
              setScreenShareTrack(undefined);
            } else {
              // 참가자 상태 업데이트
              setRemoteParticipantStates((prev) => {
                const newStates = new Map(prev);
                const currentState = newStates.get(participant.identity) || {
                  isCameraEnabled: false,
                  isMicEnabled: false,
                };

                if (publication.kind === 'video') {
                  currentState.isCameraEnabled = false;
                } else if (publication.kind === 'audio') {
                  currentState.isMicEnabled = false;
                }

                newStates.set(participant.identity, currentState);
                return newStates;
              });

              setRemoteTracks((prev) =>
                prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid),
              );
            }
          },
        );

        // 트랙 음소거/음소거 해제 이벤트 (카메라/마이크 상태 변경 감지)
        newRoom.on(RoomEvent.TrackMuted, (publication: any, participant: any) => {
          if (participant === newRoom.localParticipant) {
            // 로컬 참가자의 음소거
            if (publication.kind === 'video') {
              setIsCameraEnabled(false);
            } else if (publication.kind === 'audio') {
              setIsMicEnabled(false);
            }
          } else {
            // 원격 참가자의 음소거
            setRemoteParticipantStates((prev) => {
              const newStates = new Map(prev);
              const currentState = newStates.get(participant.identity) || {
                isCameraEnabled: false,
                isMicEnabled: false,
              };

              if (publication.kind === 'video') {
                currentState.isCameraEnabled = false;
              } else if (publication.kind === 'audio') {
                currentState.isMicEnabled = false;
              }

              newStates.set(participant.identity, currentState);
              return newStates;
            });
          }
        });

        newRoom.on(RoomEvent.TrackUnmuted, (publication: any, participant: any) => {
          if (participant === newRoom.localParticipant) {
            // 로컬 참가자의 음소거 해제
            if (publication.kind === 'video') {
              setIsCameraEnabled(true);
            } else if (publication.kind === 'audio') {
              setIsMicEnabled(true);
            }
          } else {
            // 원격 참가자의 음소거 해제
            setRemoteParticipantStates((prev) => {
              const newStates = new Map(prev);
              const currentState = newStates.get(participant.identity) || {
                isCameraEnabled: false,
                isMicEnabled: false,
              };

              if (publication.kind === 'video') {
                currentState.isCameraEnabled = true;
              } else if (publication.kind === 'audio') {
                currentState.isMicEnabled = true;
              }

              newStates.set(participant.identity, currentState);
              return newStates;
            });
          }
        });

        // 연결 - meet.ts의 connectToMeetingRoom 함수 사용
        const { connectToMeetingRoom } = await import('@/api/meet');
        console.log('LiveKit 서버 연결 시도 (useMeetingRoom):', LIVE_KIT_CONFIG.LIVEKIT_URL);
        await connectToMeetingRoom(newRoom, options);

        // 카메라와 마이크를 선택적으로 활성화 (권한이 없어도 회의 참여 가능)
        try {
          await newRoom.localParticipant.enableCameraAndMicrophone();

          // 로컬 비디오 트랙 설정
          const videoTrack = Array.from(newRoom.localParticipant.videoTrackPublications.values())[0]
            ?.videoTrack;
          setLocalTrack(videoTrack);
        } catch (mediaError) {
          console.log('미디어 접근 권한이 없습니다. 오디오만으로 참여를 시도합니다.');

          // 마이크만 시도
          try {
            await newRoom.localParticipant.setMicrophoneEnabled(true);
          } catch (micError) {
            console.log('마이크 접근 권한도 없습니다. 관찰자 모드로 참여합니다.');
            setIsCameraEnabled(false);
            setIsMicEnabled(false);
          }
        }

        // 이미 연결된 원격 참가자들을 remoteParticipants에 추가
        const existingParticipants = Array.from(newRoom.remoteParticipants.keys());
        if (existingParticipants.length > 0) {
          setRemoteParticipants(new Set(existingParticipants));

          // 기존 참가자들의 트랙 상태 초기화
          newRoom.remoteParticipants.forEach((participant) => {
            const participantState = {
              isCameraEnabled: false,
              isMicEnabled: false,
            };

            participant.trackPublications.forEach((publication) => {
              if (publication.kind === 'video' && publication.track && !publication.isMuted) {
                participantState.isCameraEnabled = true;
              } else if (
                publication.kind === 'audio' &&
                publication.track &&
                !publication.isMuted
              ) {
                participantState.isMicEnabled = true;
              }
            });

            setRemoteParticipantStates((prev) => {
              const newStates = new Map(prev);
              newStates.set(participant.identity, participantState);
              return newStates;
            });
          });
        }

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
      const newCameraState = !isCameraEnabled;

      if (newCameraState) {
        // 카메라 켜기 - 트랙이 없으면 새로 생성, 있으면 음소거 해제
        await room.localParticipant.setCameraEnabled(true);
        const videoPublication = Array.from(
          room.localParticipant.videoTrackPublications.values(),
        )[0];
        if (videoPublication?.videoTrack) {
          await videoPublication.videoTrack.unmute();
          setLocalTrack(videoPublication.videoTrack);
        }
      } else {
        // 카메라 끄기 - 트랙 음소거 (발행은 유지)
        const videoPublication = Array.from(
          room.localParticipant.videoTrackPublications.values(),
        )[0];
        if (videoPublication?.videoTrack) {
          await videoPublication.videoTrack.mute();
        }
      }

      setIsCameraEnabled(newCameraState);
    } catch (error) {
      console.error('카메라 토글 오류:', error);
      setNotification({
        show: true,
        title: '카메라 오류',
        message: '카메라 권한이 거부되었거나 카메라를 사용할 수 없습니다.',
        type: 'error',
      });
    }
  }, [room, isCameraEnabled]);

  // 마이크 토글
  const toggleMicrophone = useCallback(async () => {
    if (!room) return;
    try {
      const newMicState = !isMicEnabled;

      if (newMicState) {
        // 마이크 켜기 - 트랙이 없으면 새로 생성, 있으면 음소거 해제
        await room.localParticipant.setMicrophoneEnabled(true);
        const audioPublication = Array.from(
          room.localParticipant.audioTrackPublications.values(),
        )[0];
        if (audioPublication?.audioTrack) {
          await audioPublication.audioTrack.unmute();
        }
      } else {
        // 마이크 끄기 - 트랙 음소거 (발행은 유지)
        const audioPublication = Array.from(
          room.localParticipant.audioTrackPublications.values(),
        )[0];
        if (audioPublication?.audioTrack) {
          await audioPublication.audioTrack.mute();
        }
      }

      setIsMicEnabled(newMicState);
    } catch (error) {
      console.error('마이크 토글 오류:', error);
      setNotification({
        show: true,
        title: '마이크 오류',
        message: '마이크 권한이 거부되었거나 마이크를 사용할 수 없습니다.',
        type: 'error',
      });
    }
  }, [room, isMicEnabled]);

  // 화면 공유 토글
  const toggleScreenShare = useCallback(async () => {
    if (!room) return;

    try {
      // 화면 공유를 시작하려고 할 때
      if (!isScreenSharing) {
        // 다른 참가자가 이미 화면 공유 중인지 확인
        if (screenShareTrack) {
          // 다른 사람이 화면 공유 중인 경우 알림 표시
          setNotification({
            show: true,
            title: '화면 공유 제한',
            message: '화면 공유는 한 명만 가능합니다. 다른 참가자가 이미 화면을 공유하고 있습니다.',
            type: 'warning',
          });
          return;
        }
      }

      await room.localParticipant.setScreenShareEnabled(!isScreenSharing);
      setIsScreenSharing(!isScreenSharing);
    } catch (error) {
      console.error('화면 공유 오류:', error);
      setError((error as Error).message);
    }
  }, [room, isScreenSharing, screenShareTrack]);

  // 알림 닫기
  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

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

    // 참가자 정보
    remoteParticipants,
    remoteParticipantStates,

    // 미디어 상태
    isCameraEnabled,
    isMicEnabled,
    isScreenSharing,

    // 알림 상태
    notification,

    // 액션 함수들
    joinRoom,
    leaveRoom,
    toggleCamera,
    toggleMicrophone,
    toggleScreenShare,
    clearNotification,

    // 유틸리티
    hasScreenShare,
    activeScreenShareTrack,
    activeScreenShareIdentity,
  };
};
