import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import ChatInputBox, { ReplyInfo } from '@/components/organisms/ChatInputBox';
import RoomLayout from '@/components/templates/RoomLayout';
import MyChatBox from '@/components/molecules/MyChatBox';
import YourChatBox from '@/components/molecules/YourChatBox';
import ProfileBox from '@/components/molecules/ProfileBox';
import { useWebSocket, WebSocketMessage } from '@/hooks/useWebSocket';
import { useRoomParams } from '@/router/hooks';
import { useAuthStore } from '@/store/authStore';
import { useChatMessages } from '@/api/chat';
import { useDateFormat } from '@/hooks/useDateFormat';

// 임시 채팅 메시지 타입
interface ChatMessage {
  id: string;
  content: string;
  timestamp: string;
  createdAt: string; // 원본 생성 시간 추가
  isMyMessage: boolean;
  userName?: string;
  userAvatar?: string;
  reply?: {
    replyName: string;
    replyContent: string;
  };
}

const ChatPage: React.FC = () => {
  const [message, setMessage] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { roomId } = useRoomParams();
  const user = useAuthStore((state) => state.user);
  const [replyInfo, setReplyInfo] = useState<ReplyInfo | null>(null);
  const location = useLocation();

  // 날짜/시간 포맷팅 훅
  const { formatTimeToKorean, getCurrentTimeForMessage } = useDateFormat();

  // 페이지 방문 시간 추적 (새 메시지 체크용) - Date 객체로 직접 생성
  const pageLoadTimeRef = useRef<Date>(new Date());
  const lastCheckedTimeRef = useRef<Date>(new Date());

  // 채팅 메시지 상태 관리
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // 가장 최근 메시지 ID 추적 (새 메시지 체크용)
  const [latestMessageId, setLatestMessageId] = useState<string | null>(null);

  // 메시지 ID -> 메시지 정보 매핑 (답글 처리를 위한 캐시)
  const messagesMapRef = useRef<Map<string, ChatMessage>>(new Map());

  // 임시 메시지 ID -> 실제 메시지 ID 매핑 (임시 메시지 추적용)
  const tempToRealIdMapRef = useRef<Map<string, string>>(new Map());

  // 기존 채팅 메시지 로드
  const {
    data: chatData,
    isLoading: isChatLoading,
    refetch: refetchChatMessages,
  } = useChatMessages(roomId || '', 50);

  // 채팅 메시지 초기 로드
  useEffect(() => {
    if (chatData?.pages && chatData.pages.length > 0) {
      const allMessages = chatData.pages
        .flatMap((page) =>
          page.data.messages.map((msg) => {
            // 답글 정보 처리
            let replyInfo: ChatMessage['reply'] = undefined;
            if (msg.originMessageId && msg.originMessageContent) {
              // 원본 메시지 작성자 정보 찾기 (현재 페이지 + 캐시에서)
              const allMsgsInPages = chatData.pages.flatMap((p) => p.data.messages);
              let originalMessage = allMsgsInPages.find(
                (m) => m.chatMessageId === msg.originMessageId,
              );

              // 현재 페이지에서 찾지 못했다면 캐시에서 찾기
              if (!originalMessage) {
                const cachedMessage = messagesMapRef.current.get(msg.originMessageId);
                if (cachedMessage) {
                  originalMessage = {
                    chatMessageId: cachedMessage.id,
                    userId: cachedMessage.isMyMessage ? user?.userId || '' : '',
                    userName: cachedMessage.userName || '',
                    profileImage: cachedMessage.userAvatar || '',
                    content: cachedMessage.content,
                    createdAt: '',
                    originMessageId: '',
                    originMessageContent: null,
                  };
                }
              }

              // 원본 메시지 작성자 이름 결정
              let replyName = '알 수 없는 사용자';
              if (originalMessage?.userName) {
                replyName = originalMessage.userName;
              } else if (originalMessage?.userId === user?.userId) {
                replyName = '나';
              }

              replyInfo = {
                replyName,
                replyContent: msg.originMessageContent,
              };
            }

            return {
              id: msg.chatMessageId,
              content: msg.content,
              timestamp: (() => {
                const original = msg.createdAt;
                const converted = formatTimeToKorean(msg.createdAt);

                // 시간 변환 디버깅
                console.log('🕐 서버 시간 변환 상세:', {
                  original: original,
                  dateObject: new Date(original),
                  localTime: new Date(original).toLocaleString('ko-KR'),
                  convertedKorean: converted,
                  utcTime: new Date(original).toISOString(),
                  timestampMs: new Date(original).getTime(),
                });

                return converted;
              })(), // 서버 시간을 한국 시간으로 변환
              createdAt: msg.createdAt,
              isMyMessage: msg.userId === user?.userId,
              userName: msg.userName,
              userAvatar: msg.profileImage,
              reply: replyInfo,
            };
          }),
        )
        .sort((a, b) => {
          // 시간순 정렬 (오래된 것부터)
          const timeA = new Date(a.createdAt).getTime();
          const timeB = new Date(b.createdAt).getTime();

          // 시간이 다르면 시간순 정렬
          if (timeA !== timeB) {
            return timeA - timeB;
          }

          // 시간이 같다면 ID로 정렬 (안정성을 위해)
          return a.id.localeCompare(b.id);
        });

      // 메시지 캐시에 저장
      allMessages.forEach((msg) => {
        messagesMapRef.current.set(msg.id, msg);
        console.log('💾 메시지 캐시에 저장:', msg.id, msg.userName);
      });

      console.log('기존 채팅 메시지 로드 완료:', allMessages.length, '개');
      console.log('💾 총 캐시 크기:', messagesMapRef.current.size);
      setChatMessages(allMessages);

      // 가장 최근 메시지 ID 업데이트
      if (allMessages.length > 0) {
        setLatestMessageId(allMessages[allMessages.length - 1].id);
      }
    }
  }, [chatData, user?.userId]);

  // 페이지 로드 시와 location 변경 시 새 메시지 체크
  useEffect(() => {
    if (roomId) {
      console.log('📍 페이지 로드/location 변경 - 채팅 메시지 새로고침');
      pageLoadTimeRef.current = new Date();
      lastCheckedTimeRef.current = new Date();

      // 약간의 지연 후 메시지 새로고침 (다른 초기화가 완료된 후)
      const timer = setTimeout(() => {
        refetchChatMessages();
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [location.pathname, roomId, refetchChatMessages]);

  // 컴포넌트 마운트 시 새 메시지 체크
  useEffect(() => {
    if (roomId) {
      console.log('🚀 ChatPage 컴포넌트 마운트 - 채팅 메시지 새로고침');
      // 약간의 지연 후 새 메시지 체크 (초기 로드가 완료된 후)
      const timer = setTimeout(() => {
        refetchChatMessages();
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [roomId, refetchChatMessages]); // roomId가 변경될 때만 실행

  // 페이지 포커스 시 새 메시지 체크
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && roomId) {
        console.log('📱 페이지가 다시 활성화됨 - 채팅 메시지 새로고침');
        refetchChatMessages();
      }
    };

    const handleFocus = () => {
      if (roomId) {
        console.log('🔍 페이지 포커스 - 채팅 메시지 새로고침');
        refetchChatMessages();
      }
    };

    // 이벤트 리스너 등록
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      // 이벤트 리스너 정리
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [roomId, refetchChatMessages]);

  const handleMessageChange = (newMessage: string) => {
    setMessage(newMessage);
  };
  // 메시지 전송 핸들러
  const handleSendMessage = (message: string) => {
    if (!message.trim()) {
      return;
    }

    if (!isConnected) {
      console.warn('채팅방에 연결되지 않았습니다.');
      return;
    }

    if (!roomId) {
      console.warn('방 ID가 없습니다.');
      return;
    }

    // WebSocket으로 메시지 전송
    let originMessageId = replyInfo?.messageId || null;

    // 임시 메시지에 답글하는 경우, 실제 메시지 ID로 교체 시도
    if (originMessageId && originMessageId.startsWith('temp-')) {
      const realMessageId = tempToRealIdMapRef.current.get(originMessageId);
      if (realMessageId) {
        console.log(
          '임시 메시지 ID를 실제 메시지 ID로 교체:',
          originMessageId,
          '->',
          realMessageId,
        );
        originMessageId = realMessageId;
      } else {
        console.warn('임시 메시지의 실제 ID를 찾을 수 없음. 답글 기능이 제한될 수 있습니다.');
        // 임시 메시지에 답글하는 경우 originMessageId를 null로 설정
        originMessageId = null;
      }
    }

    const success = sendMessage(roomId!, message.trim(), originMessageId);

    if (success) {
      // Optimistic update: 전송 즉시 UI에 임시 메시지 추가
      const tempCreatedAt = getCurrentTimeForMessage();
      const tempMessage: ChatMessage = {
        id: `temp-${Date.now()}`, // 임시 ID
        content: message.trim(),
        timestamp: (() => {
          const original = tempCreatedAt;
          const converted = formatTimeToKorean(tempCreatedAt);

          // 임시 메시지 시간 변환 디버깅
          console.log('🕐 임시 메시지 시간 변환 상세:', {
            original: original,
            dateObject: new Date(original),
            localTime: new Date(original).toLocaleString('ko-KR'),
            convertedKorean: converted,
            utcTime: new Date(original).toISOString(),
            timestampMs: new Date(original).getTime(),
          });

          return converted;
        })(), // 서버와 동일한 포맷 사용
        createdAt: tempCreatedAt, // 서버와 호환
        isMyMessage: true,
        userName: user?.name || '나',
        userAvatar: user?.profileImage || undefined,
        reply: replyInfo
          ? {
              replyName: replyInfo.replyToText,
              replyContent: replyInfo.contentText,
            }
          : undefined,
      };

      // 임시 메시지를 즉시 화면에 추가 (항상 맨 끝에 추가 - 내가 보낸 메시지이므로 가장 최근)
      setChatMessages((prev) => {
        console.log('📤 임시 메시지 추가:', tempMessage.content);
        return [...prev, tempMessage];
      });

      // 임시 메시지도 캐시에 저장 (답글 참조를 위해)
      messagesMapRef.current.set(tempMessage.id, tempMessage);
      console.log('💾 임시 메시지 캐시에 저장:', tempMessage.id, tempMessage.userName);

      console.log('임시 메시지 추가:', tempMessage);
      setMessage(''); // 전송 후 입력창 비우기
      setReplyInfo(null); // 답글 모드 해제
    } else {
      console.error('메시지 전송에 실패했습니다.');
      // 연결 상태에 따른 구체적인 메시지 표시
      if (status === 'CONNECTING') {
        console.warn('아직 채팅방에 연결 중입니다. 잠시 후 다시 시도해주세요.');
      } else if (status === 'DISCONNECTED') {
        console.warn('채팅방 연결이 끊어졌습니다. 다시 연결 중...');
      }
    }
  };

  // 답글 핸들러
  const handleReply = (chatId: string) => {
    const targetMessage = chatMessages.find((msg) => msg.id === chatId);
    if (targetMessage) {
      setReplyInfo({
        messageId: chatId,
        replyToText: targetMessage.isMyMessage ? '나' : targetMessage.userName || '사용자',
        contentText: targetMessage.content,
      });

      // 답글 설정 후 입력창에 포커스
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100); // 약간의 지연을 줘서 답글 UI가 렌더링된 후 포커스

      console.log('답글 설정:', {
        targetId: chatId,
        isTemp: chatId.startsWith('temp-'),
        content: targetMessage.content.slice(0, 20) + '...',
      });
    }
  };

  // 메시지 삭제 핸들러 (내 메시지만)
  const handleDeleteMessage = (chatId: string) => {
    setChatMessages((prev) => prev.filter((msg) => msg.id !== chatId));
  };

  // 답글 취소 핸들러
  const handleCancelReply = () => {
    setReplyInfo(null);
  };

  // WebSocket 메시지 핸들러
  const handleWebSocketMessage = useCallback(
    (wsMessage: WebSocketMessage) => {
      console.log('📨 WebSocket 메시지 수신:', wsMessage);

      // CHAT_MESSAGE 타입의 메시지 처리
      if (wsMessage.type === 'CHAT_MESSAGE') {
        const messageData = wsMessage.data;

        // 중복 메시지 방지: 이미 존재하는 메시지인지 확인
        setChatMessages((prevMessages) => {
          const existingMessage = prevMessages.find((msg) => msg.id === messageData.chatMessageId);
          if (existingMessage) {
            console.log('중복 메시지 무시:', messageData.chatMessageId);
            return prevMessages;
          }

          // 내가 보낸 메시지인 경우, 임시 메시지를 실제 메시지로 교체
          let updatedMessages = [...prevMessages];
          let tempMessageRemoved = false;
          if (messageData.senderId === user?.userId) {
            // 최근 임시 메시지를 찾아서 제거 (같은 내용 + 답글 정보도 확인)
            for (let i = updatedMessages.length - 1; i >= 0; i--) {
              const msg = updatedMessages[i];
              if (
                msg.id.startsWith('temp-') &&
                msg.content.trim() === messageData.content.trim() &&
                msg.isMyMessage
              ) {
                // 답글 정보도 일치하는지 확인
                const tempHasReply = !!msg.reply;
                const realHasReply = !!(
                  messageData.originMessageId && messageData.originMessageContent
                );

                if (tempHasReply === realHasReply) {
                  console.log(
                    '✅ 임시 메시지 제거:',
                    msg.id,
                    '-> 실제 메시지:',
                    messageData.chatMessageId,
                  );
                  // 임시 메시지 ID와 실제 메시지 ID 매핑 저장
                  tempToRealIdMapRef.current.set(msg.id, messageData.chatMessageId);
                  // 캐시에서 임시 메시지 제거
                  messagesMapRef.current.delete(msg.id);
                  updatedMessages.splice(i, 1);
                  tempMessageRemoved = true;
                  break; // 가장 최근 것만 제거
                }
              }
            }
          }

          // 답글 정보 처리 개선
          let replyInfo: ChatMessage['reply'] = undefined;
          if (messageData.originMessageId && messageData.originMessageContent) {
            console.log('🔍 답글 처리 시작 - originMessageId:', messageData.originMessageId);
            console.log('🔍 원본 메시지 내용:', messageData.originMessageContent);

            // 1. 원본 메시지를 현재 메시지 목록에서 ID로 찾기
            let originalMessage = updatedMessages.find(
              (msg) => msg.id === messageData.originMessageId,
            );
            console.log('📝 현재 메시지 목록에서 ID로 찾은 원본 메시지:', originalMessage);

            // 2. ID로 찾지 못했다면 캐시에서 찾기
            if (!originalMessage) {
              originalMessage = messagesMapRef.current.get(messageData.originMessageId);
              console.log('💾 캐시에서 ID로 찾은 원본 메시지:', originalMessage);
            }

            // 3. 여전히 찾지 못했다면 메시지 내용과 시간 기반으로 찾기 (가장 정확한 방법)
            if (!originalMessage && messageData.originMessageContent) {
              originalMessage = updatedMessages.find(
                (msg) => msg.content.trim() === messageData.originMessageContent.trim(),
              );
              console.log('🔍 내용으로 찾은 원본 메시지:', originalMessage);

              // 내용으로 찾았다면 캐시도 업데이트 (다음번을 위해)
              if (originalMessage) {
                messagesMapRef.current.set(messageData.originMessageId, originalMessage);
                console.log('💾 내용으로 찾은 메시지를 캐시에 추가:', messageData.originMessageId);
              }
            }

            // 4. 여전히 찾지 못했다면 캐시에서 내용으로 찾기
            if (!originalMessage) {
              for (const [id, cachedMsg] of messagesMapRef.current.entries()) {
                if (cachedMsg.content.trim() === messageData.originMessageContent.trim()) {
                  originalMessage = cachedMsg;
                  console.log('💾 캐시에서 내용으로 찾은 원본 메시지:', originalMessage);
                  break;
                }
              }
            }

            // 5. 임시 메시지 매핑도 확인 (임시 메시지 ID가 실제 메시지 ID로 변환된 경우)
            if (!originalMessage) {
              for (const [tempId, realId] of tempToRealIdMapRef.current.entries()) {
                if (realId === messageData.originMessageId) {
                  // 해당 임시 메시지 ID로 캐시에서 찾기 (이미 실제 메시지로 교체되었을 수 있음)
                  originalMessage = messagesMapRef.current.get(realId);
                  console.log('🔄 임시->실제 ID 매핑으로 찾은 원본 메시지:', originalMessage);
                  break;
                }
              }
            }

            // 원본 메시지 작성자 이름 결정
            let replyName = '알 수 없는 사용자';
            if (originalMessage?.userName) {
              replyName = originalMessage.userName;
              console.log('✅ 사용자 이름으로 설정:', replyName);
            } else if (originalMessage?.isMyMessage) {
              replyName = '나';
              console.log('✅ 내 메시지로 설정:', replyName);
            } else {
              console.log('❌ 원본 메시지를 찾을 수 없음. 캐시 크기:', messagesMapRef.current.size);
              console.log('❌ 캐시 내용:', Array.from(messagesMapRef.current.keys()));
              console.log('❌ 현재 메시지 목록 크기:', updatedMessages.length);
            }
            replyInfo = {
              replyName,
              replyContent: messageData.originMessageContent,
            };
          }

          const newMessage: ChatMessage = {
            id: messageData.chatMessageId,
            content: messageData.content,
            timestamp: (() => {
              const original = messageData.createdAt;
              const converted = formatTimeToKorean(messageData.createdAt);

              // 시간 변환 디버깅
              console.log('🕐 WebSocket 서버 시간 변환 상세:', {
                original: original,
                dateObject: new Date(original),
                localTime: new Date(original).toLocaleString('ko-KR'),
                convertedKorean: converted,
                utcTime: new Date(original).toISOString(),
                timestampMs: new Date(original).getTime(),
              });

              return converted;
            })(), // 서버 시간을 한국 시간으로 변환
            createdAt: messageData.createdAt,
            isMyMessage: messageData.senderId === user?.userId,
            userName: messageData.userName,
            userAvatar: messageData.profileImage,
            reply: replyInfo,
          };

          // 새 메시지를 캐시에 저장
          messagesMapRef.current.set(newMessage.id, newMessage);
          console.log('💾 새 메시지 캐시에 저장:', newMessage.id, newMessage.userName);

          console.log('새 메시지 추가:', newMessage);

          // 가장 최근 메시지 ID 업데이트
          setLatestMessageId(newMessage.id);

          // 실시간 WebSocket 메시지는 항상 맨 끝에 추가
          // (WebSocket 메시지는 이미 시간순으로 도착하므로 추가 정렬 불필요)
          const allMessages = [...updatedMessages, newMessage];

          if (tempMessageRemoved && messageData.senderId === user?.userId) {
            console.log('📍 내 메시지: 임시 메시지 대체하여 맨 끝에 추가');
          } else {
            console.log('📍 실시간 메시지: 맨 끝에 추가 (시간순 보장)');
          }

          console.log(
            '📋 최종 메시지 순서:',
            allMessages.map((m) => ({
              id: m.id,
              content: m.content.slice(0, 20),
              time: m.createdAt,
              isMyMessage: m.isMyMessage,
            })),
          );

          return allMessages;
        });
      } else if (wsMessage.type === 'CONNECTION_ESTABLISHED') {
        console.log('✅ WebSocket 연결 완전히 설정됨:', wsMessage);
      }
    },
    [user?.userId],
  );

  // WebSocket 연결
  const { isConnected, sendMessage, status, connect, resetConnectionAttempts } = useWebSocket({
    onMessage: handleWebSocketMessage,
    onConnect: () => {
      console.log('채팅방에 연결되었습니다.');
    },
    onDisconnect: () => {
      console.log('채팅방 연결이 해제되었습니다.');
    },
    onError: (error) => {
      console.error('채팅방 연결 오류:', error);
    },
  });

  // 채팅 메시지가 업데이트될 때마다 스크롤을 맨 아래로 이동
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // 답글 박스가 나타나거나 사라질 때 스크롤 조정
  useEffect(() => {
    if (chatContainerRef.current) {
      if (replyInfo) {
        // 답글 박스가 나타날 때: 답글 박스 높이만큼 위로 스크롤
        const replyBoxHeight = 80; // 답글 박스 대략적인 높이
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight - replyBoxHeight;
      } else {
        // 답글 박스가 사라질 때: 맨 아래로 스크롤
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }
  }, [replyInfo]);

  return (
    <RoomLayout userRole="member">
      <div className="flex flex-col h-[calc(100vh-200px)] min-h-[620px]">
        {/* 연결 상태 표시 */}
        {/* <div className="px-4 py-2 bg-gray-50 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <div
                className={`w-2 h-2 rounded-full ${
                  isConnected
                    ? 'bg-green-500'
                    : status === 'CONNECTING'
                      ? 'bg-yellow-500 animate-pulse'
                      : status === 'RECONNECTING'
                        ? 'bg-yellow-500 animate-pulse'
                        : 'bg-red-500'
                }`}
              ></div>
              <span
                className={
                  isConnected
                    ? 'text-green-700'
                    : status === 'CONNECTING'
                      ? 'text-yellow-700'
                      : status === 'RECONNECTING'
                        ? 'text-yellow-700'
                        : 'text-red-700'
                }
              >
                {isConnected
                  ? '채팅방에 연결됨'
                  : status === 'CONNECTING'
                    ? '채팅방 연결 중...'
                    : status === 'RECONNECTING'
                      ? '재연결 시도 중...'
                      : '연결 실패'}
              </span>
              {status === 'ERROR' && (
                <span className="text-xs text-gray-500 ml-2">(서버에 연결할 수 없습니다)</span>
              )}
            </div> */}

        {/* 수동 재연결 버튼 */}
        {/* {(status === 'ERROR' || status === 'DISCONNECTED') && (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    resetConnectionAttempts();
                    connect();
                  }}
                  className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                >
                  재연결
                </button>
              </div>
            )}
          </div>
        </div> */}

        {/* 채팅 내용 영역 */}
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto px-4 py-4">
          <div className="space-y-4">
            {/* 채팅 메시지들 */}
            {chatMessages.map((chatMessage, index) => {
              // 이전 메시지와 다른 사용자인지 확인 (프로필 표시 여부 결정)
              const prevMessage = index > 0 ? chatMessages[index - 1] : null;
              const showProfile =
                !prevMessage ||
                prevMessage.isMyMessage !== chatMessage.isMyMessage ||
                prevMessage.userName !== chatMessage.userName;

              return (
                <div key={chatMessage.id}>
                  {/* 채팅 메시지 */}
                  {chatMessage.isMyMessage ? (
                    <MyChatBox
                      myChatId={chatMessage.id}
                      myChatContent={chatMessage.content}
                      myChatTimestamp={chatMessage.timestamp}
                      reply={chatMessage.reply}
                      onReply={handleReply}
                      onDelete={handleDeleteMessage}
                    />
                  ) : (
                    <div className="flex items-start gap-3">
                      {/* 상대방 프로필 */}
                      {showProfile ? (
                        <div className="flex-shrink-0">
                          <ProfileBox
                            nameText={chatMessage.userName || '사용자'}
                            nameTextVariant="body"
                            layout="vertical"
                            avatarName={chatMessage.userName}
                            avatarSrc={chatMessage.userAvatar}
                            avatarSize="md"
                          />
                        </div>
                      ) : (
                        <div className="w-[50px]"></div> // 프로필 크기만큼 빈 공간
                      )}

                      {/* 상대방 메시지 */}
                      <div className="flex-1">
                        <YourChatBox
                          yourChatId={chatMessage.id}
                          yourChatContent={chatMessage.content}
                          yourChatTimestamp={chatMessage.timestamp}
                          reply={chatMessage.reply}
                          onReply={handleReply}
                          className="!max-w-[66.67%] !mr-0"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 구분선 */}
        <div className="border-t border-stroke mx-[-2px] mb-4"></div>

        {/* 하단 고정 입력 박스 */}
        <div className="flex-shrink-0 bg-white mx-[-12px]">
          <ChatInputBox
            ref={inputRef}
            message={message}
            onMessageChange={handleMessageChange}
            onSendMessage={handleSendMessage}
            replyInfo={replyInfo}
            onCancelReply={handleCancelReply}
            disabled={!isConnected}
            placeholder={isConnected ? '메시지를 입력하세요...' : '채팅방에 연결 중...'}
          />
        </div>
      </div>
    </RoomLayout>
  );
};

export default ChatPage;
