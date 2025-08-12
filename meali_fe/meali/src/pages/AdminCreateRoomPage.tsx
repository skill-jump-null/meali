import React, { useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import AdminLayout from '@/components/templates/AdminLayout';
import RoomForm from '@/components/organisms/RoomForm';
import {
  RoomFormData,
  useCreateRoom,
  useRoomDetail,
  convertRoomFormToApiFormat,
  SelectedUser,
} from '@/api/room';

const AdminCreateRoomPage: React.FC = () => {
  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId?: string }>();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { createRoom, isLoading } = useCreateRoom();

  // location.state에서 전달받은 데이터 확인
  const locationState = location.state as { roomData?: any; isEdit?: boolean } | null;
  const roomDataFromState = locationState?.roomData;
  const isEditFromState = locationState?.isEdit;

  // 편집 모드 여부 판단 - state에서 온 경우 우선
  const isEditMode = isEditFromState || !!roomId;
  const mode = isEditMode ? 'edit' : 'create';

  // 방 상세 정보 조회 (편집 모드이면서 state에 데이터가 없는 경우에만)
  const { data: roomDetail, isLoading: isLoadingDetail } = useRoomDetail(
    isEditMode && !roomDataFromState ? roomId : undefined,
  );

  // 로컬 시간 기준으로 YYYY-MM-DD 형식으로 변환하는 함수
  const formatDateToLocal = (dateString: string): string => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // 방 상세 정보를 RoomForm initialData 형식으로 변환
  const initialFormData = useMemo(() => {
    if (!isEditMode) return undefined;

    // state에서 전달받은 데이터가 있는 경우 우선 사용
    if (roomDataFromState) {
      console.log('Using roomData from state:', roomDataFromState);

      // 날짜를 YYYY-MM-DD 형식으로 변환 (로컬 시간 기준)
      const startDate = formatDateToLocal(roomDataFromState.createdAt);
      const endDate = formatDateToLocal(roomDataFromState.expiredAt);

      console.log('Converted dates:', {
        original: {
          createdAt: roomDataFromState.createdAt,
          expiredAt: roomDataFromState.expiredAt,
        },
        converted: { startDate, endDate },
      }); // 멘토 정보 변환
      const mentorList: SelectedUser[] = roomDataFromState.mentor
        ? [
            {
              id: roomDataFromState.mentor.userId,
              name: roomDataFromState.mentor.name,
            },
          ]
        : [];

      // 멘티 정보 변환
      const menteeList: SelectedUser[] =
        roomDataFromState.mentees?.map((mentee: any) => ({
          id: mentee.userId,
          name: mentee.name,
        })) || [];

      return {
        startDate,
        endDate,
        mentorList,
        menteeList,
      };
    }

    // state에 데이터가 없고 API에서 조회한 데이터가 있는 경우
    if (!roomDetail?.data?.roomInfo) return undefined;

    const roomInfo = roomDetail.data.roomInfo;

    // 날짜를 YYYY-MM-DD 형식으로 변환 (로컬 시간 기준)
    const startDate = formatDateToLocal(roomInfo.createdAt);
    const endDate = formatDateToLocal(roomInfo.expiredAt);

    // 멘토 정보 변환
    const mentorList: SelectedUser[] = roomInfo.mentor
      ? [
          {
            id: roomInfo.mentor.userId,
            name: roomInfo.mentor.name,
          },
        ]
      : [];

    // 멘티 정보 변환
    const menteeList: SelectedUser[] =
      roomInfo.mentees?.map((mentee) => ({
        id: mentee.userId,
        name: mentee.name,
      })) || [];

    return {
      startDate,
      endDate,
      mentorList,
      menteeList,
    };
  }, [isEditMode, roomDataFromState, roomDetail]);

  const handleSubmit = (formData: RoomFormData) => {
    if (isEditMode) {
      // TODO: 편집 모드 로직 구현 (향후 스마트 API 연동 시 추가)
      alert('편집 기능은 준비 중입니다.');
      return;
    }

    // 생성 모드 - 제목 없이 방 생성
    const createRoomData = convertRoomFormToApiFormat(formData);

    createRoom(createRoomData, {
      onSuccess: () => {
        // 방 목록 캐시 무효화하여 최신 데이터 다시 가져오기
        queryClient.invalidateQueries({ queryKey: ['adminRooms'] });
        alert('방이 성공적으로 생성되었습니다.');
        navigate('/admin/rooms');
      },
      onError: (error) => {
        alert(`방 생성 실패: ${error.message}`);
      },
    });
  };

  const handleCancel = () => {
    navigate('/admin/rooms');
  };

  // 편집 모드에서 데이터 로딩 중일 때 (state에 데이터가 없고 API 로딩 중인 경우만)
  if (isEditMode && !roomDataFromState && isLoadingDetail) {
    return (
      <AdminLayout userRole="admin">
        <div className="flex items-center justify-center h-64">
          <p>방 정보를 불러오는 중...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout userRole="admin">
      <div className="max-w-2xl mx-auto p-6">
        <RoomForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={isLoading}
          mode={mode}
          initialData={initialFormData}
        />
      </div>
    </AdminLayout>
  );
};

export default AdminCreateRoomPage;
