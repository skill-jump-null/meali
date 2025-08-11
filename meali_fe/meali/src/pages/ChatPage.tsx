import React, { useState, useRef, useEffect, useCallback } from 'react';
import ChatInputBox, { ReplyInfo } from '@/components/organisms/ChatInputBox';
import RoomLayout from '@/components/templates/RoomLayout';
import MyChatBox from '@/components/molecules/MyChatBox';
import YourChatBox from '@/components/molecules/YourChatBox';
import ProfileBox from '@/components/molecules/ProfileBox';
import { useWebSocket, WebSocketMessage } from '@/hooks/useWebSocket';
import { useRoomParams } from '@/router/hooks';
import { useAuthStore } from '@/store/authStore';
import { useChatMessages } from '@/api/chat';

// 임시 채팅 메시지 타입
interface ChatMessage {
  id: string;
  content: string;
  timestamp: string;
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
  const { roomId } = useRoomParams();
  const user = useAuthStore((state) => state.user);
  const [replyInfo, setReplyInfo] = useState<ReplyInfo | null>(null);

  // 채팅 메시지 상태 관리
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // 기존 채팅 메시지 로드
  const { data: chatData, isLoading: isChatLoading } = useChatMessages(roomId || '', 50);

  // 채팅 메시지 초기 로드
  useEffect(() => {
    if (chatData?.pages && chatData.pages.length > 0) {
      const allMessages = chatData.pages
        .flatMap((page) =>
          page.data.messages.map((msg) => {
            // 답글 정보 처리
            let replyInfo: ChatMessage['reply'] = undefined;
            if (msg.originMessageId && msg.originMessageContent) {
              // 원본 메시지 작성자 정보 찾기 (현재 페이지에서)
              const allMsgsInPages = chatData.pages.flatMap((p) => p.data.messages);
              const originalMessage = allMsgsInPages.find(
                (m) => m.chatMessageId === msg.originMessageId,
              );

              replyInfo = {
                replyName: originalMessage?.userName || '알 수 없는 사용자',
                replyContent: msg.originMessageContent,
              };
            }

            return {
              id: msg.chatMessageId,
              content: msg.content,
              timestamp: new Date(msg.createdAt).toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              }),
              isMyMessage: msg.userId === user?.userId,
              userName: msg.userName,
              userAvatar: msg.profileImage,
              reply: replyInfo,
            };
          }),
        )
        .reverse(); // 최신 순으로 정렬

      console.log('기존 채팅 메시지 로드 완료:', allMessages.length, '개');
      setChatMessages(allMessages);
    }
  }, [chatData, user?.userId]);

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
    const originMessageId = replyInfo?.messageId || null;
    const success = sendMessage(roomId!, message.trim(), originMessageId);

    if (success) {
      // Optimistic update: 전송 즉시 UI에 임시 메시지 추가
      const tempMessage: ChatMessage = {
        id: `temp-${Date.now()}`, // 임시 ID
        content: message.trim(),
        timestamp: new Date().toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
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

      // 임시 메시지를 즉시 화면에 추가
      setChatMessages((prev) => [...prev, tempMessage]);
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
          if (messageData.senderId === user?.userId) {
            // 최근 임시 메시지를 찾아서 제거 (같은 내용의 메시지)
            for (let i = updatedMessages.length - 1; i >= 0; i--) {
              const msg = updatedMessages[i];
              if (
                msg.id.startsWith('temp-') &&
                msg.content === messageData.content &&
                msg.isMyMessage
              ) {
                console.log('임시 메시지 제거:', msg.id);
                updatedMessages.splice(i, 1);
                break; // 가장 최근 것만 제거
              }
            }
          }

          // 답글 정보 처리 개선
          let replyInfo: ChatMessage['reply'] = undefined;
          if (messageData.originMessageId && messageData.originMessageContent) {
            // 원본 메시지를 찾아서 작성자 정보 가져오기
            const originalMessage = updatedMessages.find(
              (msg) => msg.id === messageData.originMessageId,
            );
            replyInfo = {
              replyName: originalMessage?.userName || '알 수 없는 사용자',
              replyContent: messageData.originMessageContent,
            };
          }

          const newMessage: ChatMessage = {
            id: messageData.chatMessageId,
            content: messageData.content,
            timestamp: new Date(messageData.createdAt).toLocaleTimeString('ko-KR', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }),
            isMyMessage: messageData.senderId === user?.userId,
            userName: messageData.userName,
            userAvatar: messageData.profileImage,
            reply: replyInfo,
          };

          console.log('새 메시지 추가:', newMessage);
          return [...updatedMessages, newMessage];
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
        <div className="px-4 py-2 bg-gray-50 border-b">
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
            </div>

            {/* 수동 재연결 버튼 */}
            {(status === 'ERROR' || status === 'DISCONNECTED') && (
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
        </div>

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
