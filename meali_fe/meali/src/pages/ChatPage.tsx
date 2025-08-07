import React, { useState, useRef, useEffect } from 'react';
import ChatInputBox, { ReplyInfo } from '@/components/organisms/ChatInputBox';
import RoomLayout from '@/components/templates/RoomLayout';
import MyChatBox from '@/components/molecules/MyChatBox';
import YourChatBox from '@/components/molecules/YourChatBox';
import ProfileBox from '@/components/molecules/ProfileBox';
import { useWebSocket, WebSocketMessage } from '@/hooks/useWebSocket';
import { useRoomParams } from '@/router/hooks';
import { useAuthStore } from '@/store/authStore';
import { API_CONFIG } from '@/config/api';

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

  // 임시 채팅 메시지 데이터 (WebSocket 연결 후 실제 메시지로 대체될 예정)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: '안녕하십니까! 저는 채팅 페이지입니다!',
      timestamp: '13:55',
      isMyMessage: true,
    },
    {
      id: '2',
      content: '네 채팅페이지님 안녕하세요~',
      timestamp: '13:55',
      isMyMessage: false,
      userName: '박은우',
    },
    {
      id: '3',
      content: '채팅 페이지는 이번주까지 완성되어야 합니다용.',
      timestamp: '13:55',
      isMyMessage: false,
      userName: '박은우',
    },
    {
      id: '3',
      content: '반드시.',
      timestamp: '13:55',
      isMyMessage: false,
      userName: '박은우',
    },
    {
      id: '4',
      content: '앗 최대한 노력해보겠습니다.',
      timestamp: '13:55',
      isMyMessage: true,
      reply: {
        replyName: '박은우',
        replyContent: '채팅 페이지는 이번주까지 완성되어야 합니다용',
      },
    },
    {
      id: '5',
      content: '노력만으로는 안 될 것 같아요. 결과로 보여주세요^^',
      timestamp: '13:55',
      isMyMessage: false,
      userName: '박은우',
      reply: {
        replyName: '닝닝',
        replyContent: '앗 최대한 노력해보겠습니다.',
      },
    },
  ]);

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

    // WebSocket으로 메시지 전송
    const replyToData = replyInfo ? {
      messageId: replyInfo.messageId,
      senderName: replyInfo.replyToText,
      content: replyInfo.contentText,
    } : undefined;

    const success = sendWebSocketMessage(message.trim(), replyToData);
    
    if (success) {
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

  const [replyInfo, setReplyInfo] = useState<ReplyInfo | null>(null);

  // WebSocket 메시지 핸들러
  const handleWebSocketMessage = (wsMessage: WebSocketMessage) => {
    if (wsMessage.type === 'CHAT' && wsMessage.content) {
      const newMessage: ChatMessage = {
        id: wsMessage.messageId || Date.now().toString(),
        content: wsMessage.content,
        timestamp: new Date(wsMessage.timestamp).toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
        isMyMessage: wsMessage.senderId === user?.userId,
        userName: wsMessage.senderName,
        reply: wsMessage.replyTo ? {
          replyName: wsMessage.replyTo.senderName,
          replyContent: wsMessage.replyTo.content,
        } : undefined,
      };
      
      setChatMessages((prev) => [...prev, newMessage]);
    }
  };

  // WebSocket 연결
  const { isConnected, sendMessage: sendWebSocketMessage, status, connect } = useWebSocket({
    roomId: roomId || '',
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

  // 수동 재연결 핸들러
  const handleManualReconnect = () => {
    connect();
  };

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
              <div className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-green-500' : 
                status === 'CONNECTING' ? 'bg-yellow-500 animate-pulse' : 
                status === 'RECONNECTING' ? 'bg-yellow-500 animate-pulse' : 'bg-red-500'
              }`}></div>
              <span className={
                isConnected ? 'text-green-700' : 
                status === 'CONNECTING' ? 'text-yellow-700' : 
                status === 'RECONNECTING' ? 'text-yellow-700' : 'text-red-700'
              }>
                {API_CONFIG.USE_MOCK_WEBSOCKET && isConnected ? '채팅방에 연결됨 (개발 모드)' :
                 isConnected ? '채팅방에 연결됨' : 
                 status === 'CONNECTING' ? '채팅방 연결 중...' : 
                 status === 'RECONNECTING' ? '재연결 시도 중...' : '연결 실패'}
              </span>
              {status === 'ERROR' && (
                <span className="text-xs text-gray-500 ml-2">
                  (서버에 연결할 수 없습니다)
                </span>
              )}
            </div>
            
            {/* 재연결 버튼 */}
            {(status === 'ERROR' || status === 'DISCONNECTED') && (
              <button
                onClick={handleManualReconnect}
                className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
              >
                재연결
              </button>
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
