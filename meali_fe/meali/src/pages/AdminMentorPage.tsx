import React from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import TableBox from '@/components/organisms/TableBox';
import IconText from '@/components/molecules/IconText';
import Button from '@/components/atoms/Button';
import { useAppNavigate } from '@/router/hooks';
import { useAdminUsers } from '@/api/admin';

const AdminMentorPage: React.FC = () => {
  const { admin } = useAppNavigate();

  // 멘토 사용자 목록 조회 API 호출
  const {
    data: usersData,
    isLoading,
    error,
    refetch,
  } = useAdminUsers({
    role: 'MENTOR',
    page: 1,
    size: 20,
  });

  const handleManualCreate = () => {
    admin.goToSignupFrom('mentors');
  };

  // 사용자 데이터를 TableBox 형식으로 변환
  const userData = React.useMemo(() => {
    if (!usersData?.data?.users || !Array.isArray(usersData.data.users)) {
      return [];
    }

    return usersData.data.users.map((user) => ({
      name: user.name,
      email: user.email,
      school: user.school,
      phone: user.phoneNumber,
    }));
  }, [usersData]);

  return (
    <AdminLayout userRole="admin">
      <div className="px-4 sm:px-8 md:px-16 py-6">
        {/* 헤더 및 버튼 */}
        <div className="flex justify-between">
          <div className="mb-6">
            <IconText iconName="Cog6ToothIcon" textChildren="멘토 목록" textVariant="heading6" />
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
            <p>멘토 목록을 불러오는 중...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-500 mb-4">멘토 목록을 불러오는데 실패했습니다.</p>
            <Button buttonVariant="default" onClick={() => refetch()}>
              다시 시도
            </Button>
          </div>
        ) : (
          <TableBox userData={userData} />
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminMentorPage;
