import React from 'react';
import AdminLayout from '@/components/templates/AdminLayout';
import SignupForm from '@/components/organisms/SignupForm';


const SignupPage: React.FC = () => {
  return (
    <AdminLayout userRole='admin'>
        <div className="px-4 sm:px-8 md:px-16 py-6">
        <SignupForm />
      </div>
    </AdminLayout>
  );
};

export default SignupPage;
