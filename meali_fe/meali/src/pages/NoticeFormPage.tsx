import React from 'react';
import RoomLayout from '@/components/templates/RoomLayout';
import NoticeForm from '../components/organisms/NoticeForm';

const NoticeFormPage: React.FC = () => {
  return (
    <RoomLayout userRole="member">
      <div className="px-4 sm:px-8 md:px-16 py-6">
        <NoticeForm />
      </div>
    </RoomLayout>
  );
};

export default NoticeFormPage;
