import React, { useEffect, useCallback, useMemo } from 'react';

import { useAuthStore } from '@/store/authStore';
import { useInfiniteNotices } from '@/api/notice';
import { useDateFormat } from '@/hooks/useDateFormat';
import useAppNavigate, { useRoomParams } from '@/router/hooks';

import IconButton from '@/components/molecules/IconButton';
import TitleBox from '@/components/molecules/TitleBox';
import AccordionBox from '@/components/organisms/AccordionBox';
import RoomLayout from '@/components/templates/RoomLayout';

const NoticeListPage: React.FC = () => {
  const { roomId } = useRoomParams();
  const { goToCreateNotice } = useAppNavigate();
  const user = useAuthStore((state) => state.user);
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteNotices(roomId || '');
  const { formatToISODate, formatToKoreanDate } = useDateFormat();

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
              return (
                <AccordionBox
                  key={notice.noticeId}
                  iconName="CalendarIcon"
                  titleText={notice.title}
                  dateText={`작성일 : ${notice.createdAt ? formatToISODate(notice.createdAt) : ''}`}
                  startDateText={
                    notice.startDate ? formatToKoreanDate(notice.startDate) : undefined
                  }
                  endDateText={notice.endDate ? formatToKoreanDate(notice.endDate) : undefined}
                  descriptionText={notice.content}
                />
              );
            })}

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
