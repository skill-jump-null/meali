import React from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import AutomationField from '@/components/molecules/AutomationField';
import TableBox from '@/components/organisms/TableBox';
import IconText from '@/components/molecules/IconText';
import Button from '@/components/atoms/Button';
import { useAppNavigate } from '@/router/hooks';
import { useAdminRooms, useDeleteRoom } from '@/api/admin';

const AdminRoomPage: React.FC = () => {
  const { admin } = useAppNavigate();

  // 방 삭제 mutation
  const deleteRoomMutation = useDeleteRoom();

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

  const handleDeleteMultipleRooms = (roomIds: string[]) => {
    // 각 방을 순차적으로 삭제
    roomIds.forEach((roomId) => {
      deleteRoomMutation.mutate(roomId);
    });
  };

  // 디버깅: 받은 데이터 구조 확인
  console.log('roomsData:', roomsData);

  // 방 데이터를 TableBox에서 사용하는 형식으로 변환
  const roomData = React.useMemo(() => {
    // roomsData가 없는 경우
    if (!roomsData) {
      console.log('roomsData is null or undefined');
      return [];
    }

    // roomsData.data.rooms가 없거나 배열이 아닌 경우
    if (!roomsData.data?.rooms || !Array.isArray(roomsData.data.rooms)) {
      console.log('roomsData.data.rooms is not an array:', {
        data: roomsData.data,
        rooms: roomsData.data?.rooms,
        type: typeof roomsData.data?.rooms,
        isArray: Array.isArray(roomsData.data?.rooms),
        fullResponse: roomsData,
      });
      return [];
    }

    return roomsData.data.rooms.map((room) => {
      // 방 제목을 멘토 이름 기반으로 생성
      const roomTitle = room.mentor?.name ? `${room.mentor.name} 선생님의 방` : '방';

      return {
        roomId: room.id, // id를 roomId로 사용
        title: roomTitle,
        mentor: room.mentor?.name || '미배정',
        mentees: room.mentees?.map((mentee) => mentee.name) || [],
        startAt: new Date(room.createdAt).toLocaleDateString(),
        expiredAt: new Date(room.expiredAt).toLocaleDateString(),
      };
    });
  }, [roomsData]);

  return (
    <AdminLayout userRole="admin">
      <div className="px-4 sm:px-8 md:px-16 py-6">
        {/* <자동화필드 /> */}
        <AutomationField></AutomationField>
        {/* 헤더 및 버튼 */}
        <div className="flex justify-between">
          <div className="mb-6">
            <IconText iconName="HomeIcon" textChildren="방 목록" textVariant="heading6" />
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
          <TableBox roomData={roomData} onDeleteMultipleRooms={handleDeleteMultipleRooms} />
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminRoomPage;
