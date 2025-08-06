import React from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import TableBox from '@/components/organisms/TableBox';
import IconText from '@/components/molecules/IconText';
import Button from '@/components/atoms/Button';
import { useAppNavigate } from '@/router/hooks';

const AdminMentorPage: React.FC = () => {
  const { admin } = useAppNavigate();

  const handleManualCreate = () => {
    admin.goToSignupFrom('mentors');
  };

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
        <TableBox></TableBox>
      </div>
    </AdminLayout>
  );
};

export default AdminMentorPage;
