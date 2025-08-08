import React, { useEffect, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

import { useAuthStore } from '@/store/authStore';
import { useInfiniteNotices, useDeleteNotice } from '@/api/notice';
import { useDateFormat } from '@/hooks/useDateFormat';
import useAppNavigate, { useRoomParams } from '@/router/hooks';

import IconButton from '@/components/molecules/IconButton';
import TitleBox from '@/components/molecules/TitleBox';
import AccordionBox from '@/components/organisms/AccordionBox';
import RoomLayout from '@/components/templates/RoomLayout';

const NoticeListPage: React.FC = () => {
  const { roomId } = useRoomParams();
  const { goToCreateNotice, goToEditNotice } = useAppNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteNotices(roomId || '');
  const deleteNotice = useDeleteNotice(roomId || '');
  const { formatToISODate, formatToKoreanDate } = useDateFormat();

  // 새로 작성된 공지사항 ID 확인
  const newNoticeId = location.state?.newNoticeId;
  const updatedNoticeId = location.state?.updatedNoticeId;

  // 새로 작성되거나 수정된 공지사항 상태를 한 번 사용한 후 정리
  useEffect(() => {
    if (newNoticeId || updatedNoticeId) {
      // 상태 정리 (뒤로 가기 등으로 다시 올 때 아코디언이 계속 펼쳐지지 않도록)
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
  }, [newNoticeId, updatedNoticeId]);

  // 현재 사용자가 멘토인지 확인
  const isUserMentor = user?.role === 'MENTOR';

  // 글 작성 버튼 클릭 핸들러
  const handleCreateNotice = () => {
    goToCreateNotice(roomId);
  };

  // 모든 페이지의 공지사항을 하나의 배열로 합치기
  const allNotices = useMemo(() => {
    if (!data?.pages) return [];

    return data.pages
      .flatMap((page) => {
        return page.data?.content || [];
      })
      .filter((notice) => notice && notice.noticeId); // undefined나 null 값 필터링
  }, [data]);

  // 무한 스크롤 감지를 위한 스크롤 이벤트 처리
  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + document.documentElement.scrollTop >=
      document.documentElement.offsetHeight - 1000 // 1000px 전에 미리 로드
    ) {
      if (hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // 스크롤 이벤트 리스너 등록
  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <RoomLayout userRole="member">
      <div className="sm:px-8 md:px-12 space-y-6">
        <TitleBox iconName="BellIcon" titleText="공지사항" />

        {/* 초기 로딩 상태 */}
        {isLoading && allNotices.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">공지사항을 불러오는 중...</p>
          </div>
        )}

        {/* 에러 상태 */}
        {error && (
          <div className="text-center py-8">
            <p className="text-red-500">공지사항을 불러오는데 실패했습니다.</p>
            <p className="text-sm text-gray-500 mt-2">{error.message}</p>
          </div>
        )}

        {/* 공지사항 목록 */}
        {allNotices.length > 0 ? (
          <>
            {allNotices.map((notice) => {
              // 새로 작성되거나 수정된 공지사항인지 확인
              const isNewNotice = newNoticeId && notice.noticeId === newNoticeId;
              const isUpdatedNotice = updatedNoticeId && notice.noticeId === updatedNoticeId;

              // 수정 권한 확인: 멘토이고 작성자인 경우
              const canEdit = user?.role === 'MENTOR' && user?.userId === notice.userId;

              // 삭제 권한 확인: 수정 권한과 동일
              const canDelete = canEdit;

              // 수정 버튼 클릭 핸들러
              const handleEditClick = () => {
                if (roomId) {
                  // goToEditNotice의 파라미터 순서: (noticeId, roomId, options)
                  goToEditNotice(notice.noticeId, roomId, {
                    state: { noticeData: notice }, // 공지사항 데이터를 state로 전달
                  });
                }
              };

              // 삭제 버튼 클릭 핸들러
              const handleDeleteClick = () => {
                if (window.confirm('이 공지사항을 삭제하시겠습니까?')) {
                  deleteNotice.mutate(notice.noticeId);
                }
              };

              return (
                <AccordionBox
                  key={notice.noticeId}
                  iconName="PencilSquareIcon"
                  titleText={notice.title}
                  dateText={`작성일 : ${notice.createdAt ? formatToISODate(notice.createdAt) : ''}`}
                  startDateText={
                    notice.startDate ? formatToKoreanDate(notice.startDate) : undefined
                  }
                  endDateText={notice.endDate ? formatToKoreanDate(notice.endDate) : undefined}
                  descriptionText={notice.content}
                  defaultExpanded={isNewNotice || isUpdatedNotice} // 새로 작성되거나 수정된 공지사항은 펼쳐진 상태로
                  showEditButton={canEdit} // 수정 권한이 있을 때만 수정 버튼 표시
                  onEditClick={handleEditClick}
                  showDeleteButton={canDelete} // 삭제 권한이 있을 때만 삭제 버튼 표시
                  onDeleteClick={handleDeleteClick}
                />
              );
            })}{' '}
            {/* 추가 로딩 상태 (무한 스크롤) */}
            {isFetchingNextPage && (
              <div className="text-center py-4">
                <p className="text-gray-500">더 많은 공지사항을 불러오는 중...</p>
              </div>
            )}
            {/* 더 이상 로드할 데이터가 없을 때 */}
            {!hasNextPage && !isFetchingNextPage && allNotices.length > 0 && (
              <div className="text-center py-4">
                <p className="text-gray-400 text-sm">모든 공지사항을 불러왔습니다.</p>
              </div>
            )}
          </>
        ) : (
          !isLoading &&
          !error && (
            <div className="text-center py-8">
              <p className="text-gray-500">등록된 공지사항이 없습니다.</p>
            </div>
          )
        )}
      </div>

      {/* 글 작성 버튼 - 멘토인 경우에만 표시 */}
      {isUserMentor && (
        <div className="fixed bottom-12 right-12 z-20">
          <IconButton
            iconName="PlusIcon"
            onClick={handleCreateNotice}
            buttonVariant="filled"
            buttonSize="md"
          >
            글 작성
          </IconButton>
        </div>
      )}
    </RoomLayout>
  );
};

export default NoticeListPage;
