import React from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import AutomationField from '@/components/molecules/AutomationField';
import TableBox from '@/components/organisms/TableBox';
import IconText from '@/components/molecules/IconText';
import Button from '@/components/atoms/Button';
import { useAppNavigate } from '@/router/hooks';
import { useInfiniteAdminRooms, useDeleteRoom } from '@/api/admin';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';

const AdminRoomPage: React.FC = () => {
  const { admin } = useAppNavigate();

  // 방 삭제 mutation
  const deleteRoomMutation = useDeleteRoom();

  // Admin 방 목록 무한 쿼리
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteAdminRooms({
      size: 20,
      status: 'all',
    });

  // // 디버깅용 로그 추가
  // React.useEffect(() => {
  //   console.log('🔍 무한 스크롤 상태 (방 목록):', {
  //     hasNextPage,
  //     isFetchingNextPage,
  //     pagesCount: data?.pages?.length || 0,
  //     totalRooms: data?.pages?.reduce((sum, page) => sum + (page.data.rooms?.length || 0), 0) || 0,
  //   });
  // }, [hasNextPage, isFetchingNextPage, data?.pages?.length, data?.pages]);

  // Intersection Observer for infinite scroll
  const targetRef = useIntersectionObserver({
    onIntersect: () => {
      console.log('🚀 무한 스크롤 트리거 발생!', { hasNextPage, isFetchingNextPage });
      if (hasNextPage && !isFetchingNextPage) {
        console.log('📄 다음 페이지 요청 중...');
        fetchNextPage();
      }
    },
    enabled: hasNextPage && !isFetchingNextPage,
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

  // 모든 페이지의 방 데이터를 하나의 배열로 합치기
  const allRooms = React.useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap((page) => page.data.rooms || []);
  }, [data]);

  // console.log('무한 쿼리 데이터:', data);

  // 방 데이터를 TableBox에서 사용하는 형식으로 변환
  const roomData = React.useMemo(() => {
    return allRooms.map((room: any) => {
      // 방 제목을 멘토 이름 기반으로 생성
      const roomTitle = room.mentor?.name ? `${room.mentor.name} 선생님의 방` : '방';

      return {
        roomId: room.id, // id를 roomId로 사용
        title: roomTitle,
        mentor: room.mentor?.name || '미배정',
        mentees: room.mentees?.map((mentee: any) => mentee.name) || [],
        startAt: new Date(room.createdAt).toLocaleDateString(),
        expiredAt: new Date(room.expiredAt).toLocaleDateString(),
      };
    });
  }, [allRooms]);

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
            <Button buttonVariant="default" onClick={() => window.location.reload()}>
              다시 시도
            </Button>
          </div>
        ) : (
          <>
            <TableBox
              roomData={roomData}
              onDeleteMultipleRooms={handleDeleteMultipleRooms}
              originalRoomData={allRooms} // 원본 API 데이터 전달
            />

            {/* 무한 스크롤 트리거 요소 */}
            <div ref={targetRef} className="h-10 flex items-center justify-center">
              {isFetchingNextPage ? (
                <p className="text-gray-500">더 많은 방을 불러오는 중...</p>
              ) : hasNextPage ? (
                <p className="text-gray-400">아래로 스크롤하여 더 보기</p>
              ) : (
                <p className="text-gray-400">모든 방을 불러왔습니다</p>
              )}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminRoomPage;
