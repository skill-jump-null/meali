import React from 'react';
import { useParams } from 'react-router-dom';
import TitleBox from '@/components/molecules/TitleBox';
import RoomLayout from '@/components/templates/RoomLayout';
import NoticeForm from '../components/organisms/NoticeForm';

const NoticeFormPage: React.FC = () => {
  const { noticeId } = useParams<{ noticeId?: string }>();
  const isEditMode = !!noticeId;

  return (
    <RoomLayout userRole="member">
      <div className="sm:px-8 md:px-12">
        <TitleBox
          iconName="ClipboardIcon"
          titleText={isEditMode ? '공지사항 수정' : '공지사항 작성'}
        />
        <NoticeForm isEditMode={isEditMode} noticeId={noticeId} />
      </div>
    </RoomLayout>
  );
};

export default NoticeFormPage;
