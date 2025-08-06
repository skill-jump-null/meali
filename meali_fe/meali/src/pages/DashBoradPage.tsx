import React from 'react';
import DashboardLayout from '../components/templates/DashBoradLayout';

const DashboardPage: React.FC = () => {
  // 샘플 프로필 데이터
  const profileData = {
    avatarName: '나윤빈',
    nameText: '나윤빈',
    emailText: 'skdbsqls98@naver.com',
    school: '건국대학교/사학과',
    grade: '4학년',
    birthDate: '19980401',
    gender: '여',
    phoneNumber: '01032487312',
  };

  // 샘플 방 데이터
  const rooms = [
    {
      id: '1',
      roomTitle: '주홍대 외 4명',
      participantInfo: '강남중 2학년',
      startDate: '2025년 07월 01일',
      endDate: '2025년 12월 30일',
    },
    {
      id: '2',
      roomTitle: '이강현',
      participantInfo: '효정중 1학년',
      startDate: '2025년 03월 01일',
      endDate: '2025년 12월 30일',
    },
  ];

  // 이벤트 핸들러들
  const handleSettingsClick = () => {
    console.log('설정 클릭');
  };

  const handleLogoutClick = () => {
    console.log('로그아웃 클릭');
  };

  const handleEnterRoom = (roomId: string) => {
    console.log(`방 ${roomId} 입장`);
    // 여기에 방 입장 로직 추가
  };

  return (
    <DashboardLayout
      profileData={profileData}
      rooms={rooms}
      onSettingsClick={handleSettingsClick}
      onLogoutClick={handleLogoutClick}
      onEnterRoom={handleEnterRoom}
    />
  );
};

export default DashboardPage;
