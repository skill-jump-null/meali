import React from 'react';
// import clsx from 'clsx';
import IconText from './IconText';
import InputButton from './InputButton';
// import { useLocation } from 'react-router-dom';

export interface TableHeaderProps {
  className?: string;
}

const TableHeader: React.FC<TableHeaderProps> = () => {
  // const location = useLocation();
  // const isBangPath = location.pathname.includes('/bang');
  // // 수정필요!!! url을 기준으로 isBangPath 플래그 상태 변경
  return (
    <thead className="items-center bg-primary text-white">
      <tr className="w-full">
        <th className="w-2/12 py-5">
          <IconText
            iconName="UserIcon"
            iconSize="sm"
            // textChildren={isBangPath ? '멘토토' : '멘토'}
            // // 수정필요!!! 방 목록이면 멘토토라고 IconText의 Text변경
            textChildren="멘토"
            iconWeight="normal"
            textVariant="heading6"
            className="justify-center"
          />
        </th>
        <th className="w-5/12">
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
            iconName="BuildingLibraryIcon"
            iconSize="sm"
            textChildren="학교"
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
        <th className="w-1/12">
          <InputButton
            inputVariant="checkboxRadio"
            type="checkbox"
            inputClassName="focus:ring-white !border-2 !border-white"
            buttonVariant="default"
            buttonSize="sm"
            buttonChildren="삭제"
            className="pe-2"
          ></InputButton>
        </th>
      </tr>
    </thead>
  );
};

export default TableHeader;
