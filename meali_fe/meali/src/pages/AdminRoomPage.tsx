import React from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import AutomationField from '@/components/molecules/AutomationField';
import TableBox from '@/components/organisms/TableBox';
import IconText from '@/components/molecules/IconText';
import Button from '@/components/atoms/Button';
import { useAppNavigate } from '@/router/hooks';
import { useAdminRooms } from '@/api/room';

const AdminRoomPage: React.FC = () => {
  const { admin } = useAppNavigate();

  // Admin 방 목록 조회 - 기본 파라미터 설정
  const {
    data: roomsData,
    isLoading,
    error,
    refetch,
  } = useAdminRooms({
    page: 1,
    size: 20,
    status: 'all',
  });

  const handleManualCreate = () => {
    admin.goToCreateRoom();
  };

  // 디버깅: 받은 데이터 구조 확인
  console.log('roomsData:', roomsData);

  // 방 데이터를 TableBox에서 사용하는 형식으로 변환
  const tableData = React.useMemo(() => {
    // roomsData가 없는 경우
    if (!roomsData) {
      console.log('roomsData is null or undefined');
      return [];
    }

    // roomsData.data가 없거나 배열이 아닌 경우
    if (!roomsData.data || !Array.isArray(roomsData.data)) {
      console.log('roomsData.data is not an array:', {
        data: roomsData.data,
        type: typeof roomsData.data,
        isArray: Array.isArray(roomsData.data),
        fullResponse: roomsData,
      });
      return [];
    }

    return roomsData.data.map((room) => ({
      mentor: room.mentor?.name || '미배정',
      email: '', // 이메일 정보가 없으므로 빈 문자열
      mentees: room.mentees?.map((mentee) => mentee.name) || [],
      school: room.mentees?.[0]?.school || '미정',
      phone: '', // 전화번호 정보가 없으므로 빈 문자열
      startAt: new Date(room.createdAt).toLocaleDateString(),
      expiredAt: new Date(room.expiredAt).toLocaleDateString(),
    }));
  }, [roomsData]);

  return (
    <AdminLayout userRole="admin">
      <div className="px-4 sm:px-8 md:px-16 py-6">
        {/* <자동화필드 /> */}
        <AutomationField></AutomationField>
        {/* 헤더 및 버튼 */}
        <div className="flex justify-between">
          <div className="mb-6">
            <IconText iconName="Cog6ToothIcon" textChildren="방 목록" textVariant="heading6" />
          </div>
          <div className="flex-shrink-0">
            <Button
              buttonVariant="filled"
              buttonSize="lg"
              className="min-w-[100px]"
              onClick={handleManualCreate}
            >
              수동 생성
            </Button>
          </div>
        </div>

        {/* 로딩 및 에러 상태 처리 */}
        {isLoading ? (
          <div className="text-center py-8">
            <p>방 목록을 불러오는 중...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-500 mb-4">방 목록을 불러오는데 실패했습니다.</p>
            <Button buttonVariant="default" onClick={() => refetch()}>
              다시 시도
            </Button>
          </div>
        ) : (
          <TableBox tableData={tableData} />
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminRoomPage;
