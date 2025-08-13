import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import AdminLayout from '@/components/templates/AdminLayout';
import SignupForm from '@/components/organisms/SignupForm';
import { useSignup, FormData, convertToApiFormat } from '@/api/admin';
import { useAppNavigate } from '@/router/hooks';

const AdminSignupPage: React.FC = () => {
  const signupMutation = useSignup();
  const { admin } = useAppNavigate();
  const { from } = useParams<{ from: 'mentors' | 'mentees' }>();
  const queryClient = useQueryClient();

  // from 파라미터가 없으면 mentors로 기본 설정
  const currentFrom = from || 'mentors';

  const handleSignupSubmit = async (formData: FormData) => {
    try {
      // 폼 데이터를 API 스펙으로 변환
      const apiData = convertToApiFormat(formData);
      console.log('회원가입 데이터:', apiData);
      console.log('From 파라미터:', currentFrom); // 멘토/멘티 구분 확인
      await signupMutation.mutateAsync(apiData);
      alert('회원가입이 완료되었습니다!');

      // 목록 데이터 최신화를 위해 캐시 무효화
      await queryClient.invalidateQueries({ queryKey: ['adminUsers'] });

      // 회원가입 성공 시 해당 목록으로 이동
      if (currentFrom === 'mentors') {
        admin.goToMentors();
      } else if (currentFrom === 'mentees') {
        admin.goToMentees();
      } else {
        admin.goToRooms();
      }
    } catch (error: any) {
      alert(error.message || '회원가입에 실패했습니다.');
    }
  };

  const getPageTitle = () => {
    if (from === 'mentors') return '멘토 등록';
    if (from === 'mentees') return '멘티 등록';
    return '회원가입';
  };

  const getInitialRole = (): 'MENTOR' | 'MENTEE' => {
    if (from === 'mentors') return 'MENTOR';
    if (from === 'mentees') return 'MENTEE';
    return 'MENTEE'; // 기본값
  };

  return (
    <AdminLayout userRole="admin">
      <div className="px-4 sm:px-8 md:px-16 py-6">
        <SignupForm
          onSubmit={handleSignupSubmit}
          isLoading={signupMutation.isPending}
          initialRole={getInitialRole()}
        />
      </div>
    </AdminLayout>
  );
};

export default AdminSignupPage;
