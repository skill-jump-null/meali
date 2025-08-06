import React from 'react';
import RoomLayout from '@/components/templates/RoomLayout';
import AccordionBox from '@/components/organisms/AccordionBox';
import IconButton from '@/components/molecules/IconButton';
import useAppNavigate, { useRoomParams } from '@/router/hooks';
import TitleBox from '@/components/molecules/TitleBox';

const NoticeListPage: React.FC = () => {
  const { goToCreateNotice } = useAppNavigate();
  const { roomId } = useRoomParams();

  const handleCreateNotice = () => {
    goToCreateNotice(roomId);
  };

  return (
    <RoomLayout userRole="member">
      <div className="sm:px-8 md:px-12 space-y-6">
        <TitleBox iconName="BellIcon" titleText="공지사항" />
        <AccordionBox
          iconName="CalendarIcon"
          titleText="과제 제출"
          dateText="2024-01-15"
          startDateText="2024-01-10"
          endDateText="2024-01-20"
          descriptionText="과제를 제출 기간 내에 완료해주세요."
        />
        <AccordionBox
          iconName="CalendarIcon"
          titleText="과제 제출"
          dateText="2024-01-15"
          startDateText="2024-01-10"
          endDateText="2024-01-20"
          descriptionText="과제를 제출 기간 내에 완료해주세요."
        />
        <AccordionBox
          iconName="CalendarIcon"
          titleText="과제 제출"
          dateText="2024-01-15"
          startDateText="2024-01-10"
          endDateText="2024-01-20"
          descriptionText="과제를 제출 기간 내에 완료해주세요."
        />{' '}
        <AccordionBox
          iconName="CalendarIcon"
          titleText="과제 제출"
          dateText="2024-01-15"
          startDateText="2024-01-10"
          endDateText="2024-01-20"
          descriptionText="과제를 제출 기간 내에 완료해주세요."
        />{' '}
        <AccordionBox
          iconName="CalendarIcon"
          titleText="과제 제출"
          dateText="2024-01-15"
          startDateText="2024-01-10"
          endDateText="2024-01-20"
          descriptionText="과제를 제출 기간 내에 완료해주세요."
        />
      </div>

      {/* 글 작성 버튼 */}
      <div className="fixed bottom-6 right-6 z-20">
        <IconButton
          iconName="PlusIcon"
          onClick={handleCreateNotice}
          buttonVariant="filled"
          buttonSize="md"
        >
          글 작성
        </IconButton>
      </div>
    </RoomLayout>
  );
};

export default NoticeListPage;
