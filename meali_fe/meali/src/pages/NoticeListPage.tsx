import React from 'react';
import RoomLayout from '@/components/templates/RoomLayout';
import AccordionBox from '@/components/organisms/AccordionBox';

const NoticeListPage: React.FC = () => {
  return (
    <RoomLayout userRole="member">
      <AccordionBox iconName="BellIcon" titleText="그라운드 룰" />
    </RoomLayout>
  );
};

export default NoticeListPage;
