import React from 'react';
import TitleBox from '@/components/molecules/TitleBox';
import RoomLayout from '@/components/templates/RoomLayout';
import NoticeForm from '../components/organisms/NoticeForm';

const NoticeFormPage: React.FC = () => {
  return (
    <RoomLayout userRole="member">
      <div className="sm:px-8 md:px-12">
        <TitleBox iconName="ClipboardIcon" titleText="공지사항 작성" />
        <NoticeForm />
      </div>
    </RoomLayout>
  );
};

export default NoticeFormPage;
