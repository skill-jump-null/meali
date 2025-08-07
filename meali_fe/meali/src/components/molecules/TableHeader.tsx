import React from 'react';
import IconText from './IconText';
import InputButton from './InputButton';
import { useLocation } from 'react-router-dom';

export interface TableHeaderProps {
  className?: string;
}

const TableHeader: React.FC<TableHeaderProps> = () => {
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
          iconName="UserIcon"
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
          inputClassName="focus:ring-white !border-2 !border-white"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="삭제"
          className="pe-2"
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
          inputClassName="focus:ring-white !border-2 !border-white"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="삭제"
          className="pe-2"
        />
      </th>
    </tr>
  );

  return (
    <thead className="items-center bg-tertiary text-primary">
      {isRoomPath ? renderRoomHeader() : renderUserHeader()}
    </thead>
  );
};

export default TableHeader;
