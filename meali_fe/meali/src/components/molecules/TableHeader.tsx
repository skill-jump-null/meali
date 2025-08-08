import React from 'react';
import IconText from './IconText';
import InputButton from './InputButton';
import { useLocation } from 'react-router-dom';

export interface TableHeaderProps {
  className?: string;
  isAllSelected?: boolean;
  onSelectAll?: () => void;
  onBulkDelete?: () => void; // 일괄 삭제 핸들러 추가
  hasSelectedItems?: boolean; // 선택된 아이템이 있는지 표시
}

const TableHeader: React.FC<TableHeaderProps> = ({
  isAllSelected = false,
  onSelectAll,
  onBulkDelete,
  hasSelectedItems = false,
}) => {
  const location = useLocation();
  const isRoomPath = location.pathname.includes('/room');

  // 방 목록 테이블 헤더
  const renderRoomHeader = () => (
    <tr className="w-full">
      <th className="w-2/12 py-5">
        <IconText
          iconName="HomeIcon"
          iconSize="sm"
          textChildren="방 제목"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="w-2/12">
        <IconText
          iconName="UserPlusIcon"
          iconSize="sm"
          textChildren="멘토"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="w-4/12">
        <IconText
          iconName="UserIcon"
          iconSize="sm"
          textChildren="멘티"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="w-2/12">
        <IconText
          iconName="CalendarIcon"
          iconSize="sm"
          textChildren="기간"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="w-2/12">
        <InputButton
          inputVariant="checkboxRadio"
          type="checkbox"
          inputClassName="focus:ring !border-2"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="삭제"
          buttonClassName={
            hasSelectedItems
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'opacity-50 cursor-not-allowed'
          }
          className="pe-2"
          onChange={onSelectAll}
          onButtonClick={hasSelectedItems ? onBulkDelete : undefined}
          checked={isAllSelected}
        />
      </th>
    </tr>
  );

  // 멘토/멘티 목록 테이블 헤더
  const renderUserHeader = () => (
    <tr className="w-full">
      <th className="w-2/12 py-5">
        <IconText
          iconName="UserIcon"
          iconSize="sm"
          textChildren="이름"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="w-3/12">
        <IconText
          iconName="BuildingLibraryIcon"
          iconSize="sm"
          textChildren="학교"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="w-4/12">
        <IconText
          iconName="EnvelopeIcon"
          iconSize="sm"
          textChildren="이메일"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="w-2/12">
        <IconText
          iconName="PhoneIcon"
          iconSize="sm"
          textChildren="전화번호"
          iconWeight="normal"
          textVariant="heading6"
          className="justify-center"
        />
      </th>
      <th className="w-1/12">
        <InputButton
          inputVariant="checkboxRadio"
          type="checkbox"
          inputClassName="focus:ring !border-2"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="삭제"
          buttonClassName={
            hasSelectedItems
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'opacity-50 cursor-not-allowed'
          }
          className="pe-2"
          onChange={onSelectAll}
          onButtonClick={hasSelectedItems ? onBulkDelete : undefined}
          checked={isAllSelected}
        />
      </th>
    </tr>
  );

  return (
    <thead className="items-center bg-white text-primary border-b-2 border-primary">
      {isRoomPath ? renderRoomHeader() : renderUserHeader()}
    </thead>
  );
};

export default TableHeader;
