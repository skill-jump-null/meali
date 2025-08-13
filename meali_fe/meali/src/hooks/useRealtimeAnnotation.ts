import { useEffect, useState, useCallback } from 'react';
import { Room, RemoteParticipant } from 'livekit-client';

interface DrawingData {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  lineWidth: number;
  participantId: string;
  timestamp: number;
}

interface UseRealtimeAnnotationProps {
  room: Room | undefined;
  participantId: string;
}

export function useRealtimeAnnotation({ room, participantId }: UseRealtimeAnnotationProps) {
  const [remoteDrawings, setRemoteDrawings] = useState<DrawingData[]>([]);
  const [localDrawings, setLocalDrawings] = useState<DrawingData[]>([]);
  const [hiddenDrawings, setHiddenDrawings] = useState<Set<string>>(new Set());
  const [isReceivingData, setIsReceivingData] = useState(false);

  // 모든 드로잉 데이터 통합 (로컬 + 리모트, 숨겨진 것 제외)
  const visibleRemoteDrawings = remoteDrawings.filter((drawing) => !hiddenDrawings.has(drawing.id));
  const visibleLocalDrawings = localDrawings.filter((drawing) => !hiddenDrawings.has(drawing.id));
  const allDrawings = [...visibleLocalDrawings, ...visibleRemoteDrawings];

  // 내가 그린 드로잉들만 필터링 (되돌리기 권한 확인용)
  const myDrawings = allDrawings.filter((drawing) => drawing.participantId === participantId);

  // 주석 데이터 전송
  const sendDrawingData = useCallback(
    async (drawingData: DrawingData) => {
      if (!room) return;

      try {
        // 로컬에 즉시 반영 (자신의 그림을 바로 볼 수 있도록)
        if (drawingData.color === 'clear') {
          setLocalDrawings([]);
          setRemoteDrawings([]);
          setHiddenDrawings(new Set());
        } else if (drawingData.color === 'clear-my') {
          console.log('🧹 clear-my 이벤트 수신됨:', drawingData);
          // 내 그림만 지우기: 현재 allDrawings에서 해당 참가자의 모든 그림을 찾아서 숨김 처리
          const myDrawingIds = allDrawings
            .filter((d) => d.participantId === drawingData.participantId)
            .map((d) => d.id);
          console.log('숨길 그림 IDs:', myDrawingIds);
          console.log('현재 allDrawings:', allDrawings);
          setHiddenDrawings((prev) => {
            const newHidden = new Set([...prev, ...myDrawingIds]);
            console.log('새로운 hiddenDrawings:', newHidden);
            return newHidden;
          });
        } else if (drawingData.color === 'undo') {
          // undo 처리: id에서 실제 드로잉 ID 추출
          const actualDrawingId = drawingData.id.replace(/^undo-/, '').replace(/-\d+$/, '');
          setHiddenDrawings((prev) => new Set([...prev, actualDrawingId]));
        } else {
          setLocalDrawings((prev) => {
            const existingIndex = prev.findIndex((d) => d.id === drawingData.id);
            if (existingIndex !== -1) {
              const updated = [...prev];
              updated[existingIndex] = drawingData;
              return updated;
            } else {
              return [...prev, drawingData];
            }
          });
        }

        // 네트워크로 전송
        const encoder = new TextEncoder();
        const data = encoder.encode(
          JSON.stringify({
            type: 'annotation',
            data: drawingData,
          }),
        );

        await room.localParticipant.publishData(data, { reliable: true });
      } catch (error) {
        console.error('주석 데이터 전송 실패:', error);
      }
    },
    [room, allDrawings],
  );

  // 주석 데이터 수신 처리
  useEffect(() => {
    if (!room) return;

    const handleDataReceived = (payload: Uint8Array, participant?: RemoteParticipant) => {
      try {
        setIsReceivingData(true);
        const decoder = new TextDecoder();
        const message = JSON.parse(decoder.decode(payload));

        if (message.type === 'annotation') {
          const drawingData: DrawingData = message.data;

          console.log('📨 데이터 수신됨:', drawingData);

          // 자신이 보낸 일반 드로잉 데이터는 무시 (이미 로컬에 반영됨)
          // 하지만 clear, clear-my, undo 명령은 다른 참가자들에게도 전송되어야 함
          if (
            drawingData.participantId === participantId &&
            drawingData.color !== 'clear' &&
            drawingData.color !== 'clear-my' &&
            drawingData.color !== 'undo'
          ) {
            console.log('⏩ 자신이 보낸 일반 드로잉 데이터이므로 무시');
            return;
          }

          // 클리어 명령 처리
          if (drawingData.color === 'clear') {
            setRemoteDrawings([]);
            setLocalDrawings([]);
            setHiddenDrawings(new Set());
            return;
          }

          // 개인 그림 지우기 명령 처리
          if (drawingData.color === 'clear-my') {
            console.log(`🧹 ${drawingData.participantId}의 clear-my 이벤트 처리 중...`);
            // allDrawings를 직접 사용할 수 없으므로 상태를 조합해서 처리
            const targetDrawingIds = [...localDrawings, ...remoteDrawings]
              .filter((d) => d.participantId === drawingData.participantId)
              .map((d) => d.id);
            console.log(`숨길 ${drawingData.participantId}의 그림 IDs:`, targetDrawingIds);
            setHiddenDrawings((prev) => {
              const newHidden = new Set([...prev, ...targetDrawingIds]);
              console.log('📝 hiddenDrawings 업데이트됨:', newHidden);
              return newHidden;
            });
            return;
          }

          // undo 명령 처리
          if (drawingData.color === 'undo') {
            const actualDrawingId = drawingData.id.replace(/^undo-/, '').replace(/-\d+$/, '');
            setHiddenDrawings((prev) => new Set([...prev, actualDrawingId]));
            return;
          }

          setRemoteDrawings((prev) => {
            // 기존 드로잉 업데이트 또는 새 드로잉 추가
            const existingIndex = prev.findIndex((d) => d.id === drawingData.id);

            if (existingIndex !== -1) {
              // 기존 드로잉 업데이트
              const updated = [...prev];
              updated[existingIndex] = drawingData;
              return updated;
            } else {
              // 새 드로잉 추가
              return [...prev, drawingData];
            }
          });
        }
      } catch (error) {
        console.error('주석 데이터 수신 처리 실패:', error);
      } finally {
        setIsReceivingData(false);
      }
    };

    room.on('dataReceived', handleDataReceived);

    return () => {
      room.off('dataReceived', handleDataReceived);
    };
  }, [room, participantId, localDrawings, remoteDrawings]);

  // 드로잉 데이터 정리 (5분 이상 된 데이터 제거)
  useEffect(() => {
    const cleanup = setInterval(() => {
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
      setRemoteDrawings((prev) => prev.filter((drawing) => drawing.timestamp > fiveMinutesAgo));
      setLocalDrawings((prev) => prev.filter((drawing) => drawing.timestamp > fiveMinutesAgo));
    }, 60000); // 1분마다 정리

    return () => clearInterval(cleanup);
  }, []);

  const clearAllAnnotations = useCallback(() => {
    // 로컬 주석 클리어
    setLocalDrawings([]);
    setRemoteDrawings([]);
    setHiddenDrawings(new Set());

    // 다른 참가자들에게 클리어 신호 전송
    const clearData: DrawingData = {
      id: `clear-${Date.now()}`,
      points: [],
      color: 'clear',
      lineWidth: 0,
      participantId: participantId,
      timestamp: Date.now(),
    };
    sendDrawingData(clearData);
  }, [participantId, sendDrawingData]);

  return {
    remoteDrawings: allDrawings, // 통합되고 필터링된 드로잉 데이터 반환
    myDrawings, // 내가 그린 드로잉만 (되돌리기 권한 확인용)
    sendDrawingData,
    clearAllAnnotations,
    isReceivingData,
  };
}
