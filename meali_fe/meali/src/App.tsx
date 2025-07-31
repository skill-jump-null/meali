import MyChatBox from './components/molecules/MyChatBox';
import YourChatBox from './components/molecules/YourChatBox';

function App() {
  return (
    <>
      <MyChatBox
        className="m-10"
        myChatId="msg1"
        myChatContent=" 국가는 지역간의 균형있는 발전을 위하여육성할 의무를 진다."
        myChatTimestamp="13:55"
        onDelete={(id) => console.log('삭제:', id)}
        reply={{
          replyName: '주홍대',
          replyContent:
            '가나다라타파하파하가나다라마바사가나다하가나다라마바사가하가나다라마바사가라마바사아라마바사아',
        }}
      />
      <YourChatBox
        yourChatId="msg2"
        yourChatContent="안녕하세요! 반갑습니다."
        yourChatTimestamp="13:50"
        reply={{
          replyName: '나',
          replyContent:
            '이전 메시지 내용이전 메시지 내용이전 메시지 내용이전 메시지 내용이전 메시지 내용이전 메시지 내용이전 메시지 내용이전 메시지 내용이전 메시지 내용이전 메시지 내용이전 메시지 내용',
        }}
      />
      <MyChatBox
        className="m-10"
        myChatId="msg1"
        myChatContent="모진다. 국가는 지역간의 마바사가하가나다라마바사가라마바사아라마바사가하가나다라마바사가나다라마바사가라마바사아라마바사가하가나다라마바사가라마바사아라균형있는 발전을 위하여육성할 의무를 진다."
        myChatTimestamp="13:55"
        onDelete={(id) => console.log('삭제:', id)}
      />
      <YourChatBox
        yourChatId="msg2"
        yourChatContent="안녕하세요! 반갑습니다.안녕하세요! 반갑습니다.안녕하세요! 반갑습니다.안녕하세요! 반갑습니다.안녕하세요! 반갑습니다.안녕하세요! 반갑습니다.안녕하세요! 반갑습니다.안녕하세요! 반갑습니다.안녕하세요! 반갑습니다.안녕하세요! 반갑습니다."
        yourChatTimestamp="13:50"
      />
    </>
  );
}

export default App;
