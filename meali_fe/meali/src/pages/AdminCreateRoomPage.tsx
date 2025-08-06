import React, { useState } from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import RoomForm, { RoomFormData } from '@/components/organisms/RoomForm';
import { useAppNavigate } from '@/router/hooks';
import { useCreateRoom, convertRoomFormToApiFormat } from '@/api/room';

const AdminCreateRoomPage: React.FC = () => {
  const { admin } = useAppNavigate();
  const { createRoom } = useCreateRoom();
  const [isLoading, setIsLoading] = useState(false);

  const handleRoomCreate = async (formData: RoomFormData) => {
    try {
      setIsLoading(true);

      // 방 제목 입력 받기 (임시로 프롬프트 사용, 추후 폼에 추가 가능)
      const title = prompt('방 제목을 입력해주세요:', '새로운 방') || '새로운 방';

      // 폼 데이터를 API 요청 형식으로 변환
      const apiData = convertRoomFormToApiFormat(formData, title);

      console.log('방 생성 API 요청 데이터:', apiData);

      // API 호출
      const response = await createRoom(apiData);

      console.log('방 생성 응답:', response);
      alert('방이 성공적으로 생성되었습니다!');

      // 방 목록 페이지로 이동
      admin.goToRooms();
    } catch (error: any) {
      console.error('방 생성 실패:', error);
      alert(error.message || '방 생성에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // 방 목록 페이지로 돌아가기
    admin.goToRooms();
  };

  return (
    <AdminLayout userRole="admin">
      <div className="px-4 sm:px-8 md:px-16 py-6">
        <RoomForm onSubmit={handleRoomCreate} onCancel={handleCancel} isLoading={isLoading} />
      </div>
    </AdminLayout>
  );
};

export default AdminCreateRoomPage;
