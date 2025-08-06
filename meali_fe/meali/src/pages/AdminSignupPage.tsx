import React from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import SignupForm from '@/components/organisms/SignupForm';
import { useSignup, FormData, convertToApiFormat } from '@/api/admin';
import { useAppNavigate } from '@/router/hooks';

const AdminSignupPage: React.FC = () => {
  const signupMutation = useSignup();
  const { admin } = useAppNavigate();

  const handleSignupSubmit = async (formData: FormData) => {
    try {
      // 폼 데이터를 API 스펙으로 변환
      const apiData = convertToApiFormat(formData);
      console.log(apiData);
      await signupMutation.mutateAsync(apiData);
      alert('회원가입이 완료되었습니다!');
      // 회원가입 성공 시 룸 목록으로 이동
      admin.goToRooms();
    } catch (error: any) {
      alert(error.message || '회원가입에 실패했습니다.');
    }
  };

  return (
    <AdminLayout userRole="admin">
      <div className="px-4 sm:px-8 md:px-16 py-6">
        <SignupForm onSubmit={handleSignupSubmit} isLoading={signupMutation.isPending} />
      </div>
    </AdminLayout>
  );
};

export default AdminSignupPage;
