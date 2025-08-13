import React, { useState } from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import TableBox from '@/components/organisms/TableBox';
import IconText from '@/components/molecules/IconText';
import Button from '@/components/atoms/Button';
import Input from '@/components/atoms/Input';
import { useAppNavigate } from '@/router/hooks';
import { useInfiniteAdminUsers, useDeleteUsers } from '@/api/admin';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';

const AdminMenteePage: React.FC = () => {
  const { admin } = useAppNavigate();

  // 검색 상태 관리
  const [searchType, setSearchType] = useState<'name' | 'email'>('name');
  const [searchQuery, setSearchQuery] = useState('');

  // 멘티 사용자 목록 무한 쿼리
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } =
    useInfiniteAdminUsers({
      role: 'MENTEE',
      size: 20,
      query: searchQuery || undefined,
      type: searchQuery ? searchType : undefined,
    });

  // Intersection Observer for infinite scroll
  const targetRef = useIntersectionObserver({
    onIntersect: () => {
      if (hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    enabled: hasNextPage && !isFetchingNextPage,
  });

  const handleManualCreate = () => {
    admin.goToSignupFrom('mentees');
  };

  const handleSearch = () => {
    refetch();
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // 모든 페이지의 사용자 데이터를 하나의 배열로 합치기
  const allUsers = React.useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap((page) => page.data.users || []);
  }, [data]);

  // // 무한 스크롤 상태 로깅
  // React.useEffect(() => {
  //   const totalUsers = allUsers.length;
  //   console.log('🔍 무한 스크롤 상태 (멘티):', {
  //     hasNextPage,
  //     isFetchingNextPage,
  //     pagesCount: data?.pages?.length || 0,
  //     totalUsers,
  //   });
  // }, [hasNextPage, isFetchingNextPage, data?.pages?.length, allUsers.length]);

  // 사용자 데이터를 TableBox 형식으로 변환
  const userData = React.useMemo(() => {
    // console.log('🔍 allUsers 데이터:', allUsers);
    return allUsers.map((user: any) => {
      // console.log('🔍 개별 사용자 데이터:', user);
      return {
        userId: user.id || user.userId, // id 또는 userId 사용
        name: user.name,
        email: user.email,
        school: user.school,
        phone: user.phoneNumber,
      };
    });
  }, [allUsers]);

  const { mutate: deleteUsers } = useDeleteUsers();

  // 멘티 다중 삭제 핸들러
  const handleDeleteMultipleUsers = (userIds: string[]) => {
    deleteUsers(userIds);
  };

  return (
    <AdminLayout userRole="admin">
      <div className="px-4 sm:px-8 md:px-16 py-6">
        {/* 헤더 및 버튼 */}
        <div className="flex justify-between items-end mb-6">
          <div className="flex items-end gap-4">
            <div>
              <IconText iconName="UserIcon" textChildren="멘티 목록" textVariant="heading6" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* 검색 타입 라디오 버튼 */}
            <div className="flex items-center gap-2">
              <Input
                type="radio"
                inputVariant="checkboxRadio"
                checked={searchType === 'name'}
                onChange={() => setSearchType('name')}
                className="w-4 h-4"
              />
              <span className="text-sm">이름</span>
              <Input
                type="radio"
                inputVariant="checkboxRadio"
                checked={searchType === 'email'}
                onChange={() => setSearchType('email')}
                className="w-4 h-4 ml-2"
              />
              <span className="text-sm">이메일</span>
            </div>

            {/* 검색 입력창 */}
            <div className="flex items-center gap-2">
              <Input
                inputVariant="defaultText"
                inputPlaceholder={`${searchType === 'name' ? '이름' : '이메일'}으로 검색...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleSearchKeyPress}
                className="w-64"
              />
              {/* <Button buttonVariant="default" buttonSize="sm" onClick={handleSearch}>
                검색
              </Button> */}
            </div>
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
            <p>멘티 목록을 불러오는 중...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-500 mb-4">멘티 목록을 불러오는데 실패했습니다.</p>
            <Button buttonVariant="default" onClick={() => refetch()}>
              다시 시도
            </Button>
          </div>
        ) : (
          <>
            <TableBox userData={userData} onDeleteMultipleUsers={handleDeleteMultipleUsers} />

            {/* 무한 스크롤 트리거 요소 */}
            <div ref={targetRef} className="h-10 flex items-center justify-center">
              {isFetchingNextPage ? (
                <p className="text-gray-500">더 많은 멘티를 불러오는 중...</p>
              ) : hasNextPage ? (
                <p className="text-gray-400">아래로 스크롤하여 더 보기</p>
              ) : (
                <p className="text-gray-400">모든 멘티를 불러왔습니다</p>
              )}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminMenteePage;
