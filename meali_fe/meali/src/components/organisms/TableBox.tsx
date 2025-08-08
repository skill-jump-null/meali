import React, { useState, useEffect } from 'react';
import clsx from 'clsx';
import { useLocation } from 'react-router-dom';
import TableHeader from '../molecules/TableHeader';
import TableContent from '../molecules/TableContent';

// 방 목록 데이터 타입
interface RoomData {
  roomId: string;
  title: string;
  mentor: string;
  mentees: string[];
  startAt: string;
  expiredAt: string;
}

// 멘토/멘티 목록 데이터 타입
interface UserData {
  name: string;
  email: string;
  school: string;
  phone: string;
}

export interface TableBoxProps {
  className?: string;
  roomData?: RoomData[];
  userData?: UserData[];
}

const baseStyles = 'w-full border-2 border-primary rounded-lg overflow-hidden';

const TableBox: React.FC<TableBoxProps> = ({ className, roomData = [], userData = [] }) => {
  const location = useLocation();
  const isRoomPath = location.pathname.includes('/room');

  const dataLength = isRoomPath ? roomData.length : userData.length;
  const [selectedItems, setSelectedItems] = useState<boolean[]>(new Array(dataLength).fill(false));
  const [isAllSelected, setIsAllSelected] = useState(false);

  // 데이터가 변경될 때 선택 상태 초기화
  useEffect(() => {
    setSelectedItems(new Array(dataLength).fill(false));
    setIsAllSelected(false);
  }, [dataLength]);

  const handleSelectAll = () => {
    const newSelectAll = !isAllSelected;
    setIsAllSelected(newSelectAll);
    setSelectedItems(new Array(dataLength).fill(newSelectAll));
  };

  const handleItemSelect = (index: number) => {
    const newSelectedItems = [...selectedItems];
    newSelectedItems[index] = !newSelectedItems[index];
    setSelectedItems(newSelectedItems);

    // 모든 아이템이 선택되었는지 확인
    const allSelected = newSelectedItems.every((item) => item);
    setIsAllSelected(allSelected);
  };

  return (
    <div className={clsx(baseStyles, className)}>
      <table className="w-full">
        <TableHeader isAllSelected={isAllSelected} onSelectAll={handleSelectAll} />
        {isRoomPath
          ? roomData.map((data, index) => (
              <TableContent
                key={index}
                roomId={data.roomId}
                title={data.title}
                mentor={data.mentor}
                mentees={data.mentees}
                startAt={data.startAt}
                expiredAt={data.expiredAt}
                isSelected={selectedItems[index]}
                onSelect={() => handleItemSelect(index)}
              />
            ))
          : userData.map((data, index) => (
              <TableContent
                key={index}
                name={data.name}
                email={data.email}
                school={data.school}
                phone={data.phone}
                isSelected={selectedItems[index]}
                onSelect={() => handleItemSelect(index)}
              />
            ))}
      </table>
    </div>
  );
};

export default TableBox;
