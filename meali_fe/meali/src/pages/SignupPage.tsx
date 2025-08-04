import React from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import SignupForm from '@/components/organisms/SignupForm';


const SignupPage: React.FC = () => {
  return (
    <AdminLayout userRole='admin'>
        <div className="px-4 sm:px-8 md:px-16 py-6">
        {/* <SignupForm /> */}
        <SignupForm 
  onSubmit={(apiData) => {
    // apiData는 이미 API 스펙 형태
    // 바로 서버로 전송 가능
    fetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(apiData)
    });
  }}
/>
      </div>
    </AdminLayout>
  );
};

export default SignupPage;
