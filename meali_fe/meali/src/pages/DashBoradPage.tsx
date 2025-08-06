import React from 'react';
// import { useLogout, logout } from '../api/auth';
import { useParams, Navigate } from 'react-router-dom';
import { useLogout, useAuth } from '../api/auth';
import { useProfile } from '../api/user';
import { useRooms } from '../api/room';
import { useAppNavigate } from '../router/hooks';
import { useDateFormat } from '../hooks/useDateFormat';
import DashboardLayout from '../components/templates/DashBoradLayout';

const DashboardPage: React.FC = () => {
  const { userId: urlUserId } = useParams<{ userId: string }>();
  const { isAuthenticated, user } = useAuth();
  const logout = useLogout();
  const { goToRoom } = useAppNavigate();
  const { formatToKoreanDate } = useDateFormat();

  // 사용자 검증
  if (isAuthenticated && user && urlUserId !== user.userId) {
    // 올바른 사용자 대시보드로 리다이렉트
    return <Navigate to={`/dashboard/${user.userId}`} replace />;
  }

  const { data: profileData, isLoading: profileLoading, error: profileError } = useProfile();
  const { data: roomsData, isLoading: roomsLoading, error: roomsError } = useRooms();

  // 로딩 상태
  if (profileLoading || roomsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">데이터를 불러오는 중...</div>
      </div>
    );
  }

  // 에러 상태
  if (profileError || roomsError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-red-500">
          데이터를 불러오는데 실패했습니다: {profileError?.message || roomsError?.message}
        </div>
      </div>
    );
  }

  // API 응답이 없는 경우
  if (!profileData?.data?.user || !roomsData?.data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">데이터가 없습니다.</div>
      </div>
    );
  }

  // API 데이터를 컴포넌트 형식에 맞게 변환
  const profile = profileData.data.user;
  const formattedProfileData = {
    avatarName: profile.name,
    nameText: profile.name,
    emailText: profile.email,
    school: profile.school,
    grade: profile.grade,
    birthDate: profile.birth.replace(/-/g, ''), // YYYY-MM-DD -> YYYYMMDD
    gender: profile.sex === 'M' ? '남' : '여',
    phoneNumber: profile.phoneNumber,
  };

  // 방 데이터 변환
  const formattedRooms = roomsData.data.map((room) => {
    // 멘토인지 멘티인지에 따라 표시 정보 결정
    let participantInfo = '';
    let roomTitle = '';

    // 현재 사용자가 멘티인 경우
    if (room.mentor) {
      roomTitle = room.mentor.name;
      participantInfo = `${room.participantCount}명`;
    }
    // 현재 사용자가 멘토인 경우
    else if (room.mentees && room.mentees.length > 0) {
      // 멘티가 1명인 경우
      if (room.mentees.length === 1) {
        roomTitle = room.mentees[0].name;
        participantInfo = `${room.mentees[0].school} ${room.mentees[0].grade}`;
      }
      // 멘티가 2명 이상인 경우
      else {
        roomTitle = `${room.mentees[0].name} 외 ${room.mentees.length - 1}명`;
        participantInfo = `${room.mentees[0].school} ${room.mentees[0].grade}`;
      }
    }

    return {
      id: room.roomId,
      roomTitle,
      participantInfo,
      startDate: formatToKoreanDate(room.createdAt),
      endDate: formatToKoreanDate(room.expiredAt),
    };
  });

  // 설정
  const handleSettingsClick = () => {
    console.log('설정 클릭');
  };
  // 로그아웃
  const handleLogoutClick = () => {
    logout();
  };
  // 방 입장
  const handleEnterRoom = (roomId: string) => {
    goToRoom(roomId);
  };

  return (
    <DashboardLayout
      profileData={formattedProfileData}
      rooms={formattedRooms}
      onSettingsClick={handleSettingsClick}
      onLogoutClick={handleLogoutClick}
      onEnterRoom={handleEnterRoom}
    />
  );
};

export default DashboardPage;
