import React from 'react';
import IconText from './IconText';
import InputButton from './InputButton';
import { useLocation } from 'react-router-dom';

interface RoomTableHeaderProps {
  onSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isAllSelected: boolean;
  hasSelectedItems: boolean;
  onBulkDelete: () => void;
}

interface UserTableHeaderProps {
  onSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isAllSelected: boolean;
  hasSelectedItems: boolean;
  onBulkDelete: () => void;
}

type TableHeaderProps = RoomTableHeaderProps | UserTableHeaderProps;

const TableHeader: React.FC<TableHeaderProps> = ({
  onSelectAll,
  isAllSelected,
  hasSelectedItems,
  onBulkDelete,
}) => {
  const location = useLocation();

  // 삭제 버튼 클릭 핸들러
  const handleDeleteClick = () => {
    if (hasSelectedItems) {
      onBulkDelete();
    } else {
      alert('삭제할 항목을 선택해주세요.');
    }
  };

  // 방 목록 테이블 헤더
  const renderRoomHeader = () => (
    <tr className="w-full">
      <th className="py-5" style={{ width: '20%' }}>
        <IconText
          iconName="HomeIcon"
          iconSize="sm"
          textChildren="방 제목"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th style={{ width: '15%' }}>
        <IconText
          iconName="UserPlusIcon"
          iconSize="sm"
          textChildren="멘토"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th style={{ width: '30%' }}>
        <IconText
          iconName="UserIcon"
          iconSize="sm"
          textChildren="멘티"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th style={{ width: '20%' }}>
        <IconText
          iconName="CalendarIcon"
          iconSize="sm"
          textChildren="최근 수정일"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="py-5" style={{ width: '15%' }}>
        <InputButton
          inputVariant="checkboxRadio"
          type="checkbox"
          inputClassName="focus:ring !border-2"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="삭제"
          buttonClassName="!border-red text-red"
          className="pe-2"
          onChange={onSelectAll}
          onButtonClick={handleDeleteClick}
          checked={isAllSelected}
        />
      </th>
    </tr>
  );

  // 멘토/멘티 목록 테이블 헤더
  const renderUserHeader = () => (
    <tr className="w-full">
      <th className="py-5" style={{ width: '20%' }}>
        <IconText
          iconName="UserIcon"
          iconSize="sm"
          textChildren="이름"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th style={{ width: '25%' }}>
        <IconText
          iconName="EnvelopeIcon"
          iconSize="sm"
          textChildren="학교"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th style={{ width: '25%' }}>
        <IconText
          iconName="EnvelopeIcon"
          iconSize="sm"
          textChildren="이메일"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th style={{ width: '15%' }}>
        <IconText
          iconName="CalendarIcon"
          iconSize="sm"
          textChildren="가입일"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="py-5" style={{ width: '15%' }}>
        <InputButton
          inputVariant="checkboxRadio"
          type="checkbox"
          inputClassName="focus:ring !border-2"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="삭제"
          buttonClassName="!border-red text-red"
          className="pe-2"
          onChange={onSelectAll}
          onButtonClick={handleDeleteClick}
          checked={isAllSelected}
        />
      </th>
    </tr>
  );

  // 현재 경로에 따라 다른 헤더 렌더링
  if (location.pathname === '/admin/rooms') {
    return renderRoomHeader();
  } else if (location.pathname === '/admin/mentees' || location.pathname === '/admin/mentors') {
    return renderUserHeader();
  }

  return null;
};

export default TableHeader;
