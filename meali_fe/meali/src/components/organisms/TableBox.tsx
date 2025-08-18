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
  userId: string; // userId 추가
  name: string;
  email: string;
  school: string;
  phone: string;
}

export interface TableBoxProps {
  className?: string;
  roomData?: RoomData[];
  userData?: UserData[];
  onDeleteMultipleRooms?: (roomIds: string[]) => void; // 다중 방 삭제 핸들러
  onDeleteMultipleUsers?: (userIds: string[]) => void; // 다중 사용자 삭제 핸들러
  originalRoomData?: any[]; // 원본 API 데이터 추가
}

const baseStyles = 'w-full border-2 border-primary rounded-lg overflow-hidden';

const TableBox: React.FC<TableBoxProps> = ({
  className,
  roomData = [],
  userData = [],
  onDeleteMultipleRooms,
  onDeleteMultipleUsers,
  originalRoomData = [], // 원본 API 데이터
}) => {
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

  const handleBulkDelete = () => {
    if (isRoomPath) {
      if (!onDeleteMultipleRooms) return;
      // 선택된 방들의 ID 수집
      const selectedRoomIds = roomData
        .filter((_, index) => selectedItems[index])
        .map((room) => room.roomId);
      if (selectedRoomIds.length === 0) return;
      const message = `선택된 ${selectedRoomIds.length}개의 방을 정말로 삭제하시겠습니까?`;
      if (confirm(message)) {
        onDeleteMultipleRooms(selectedRoomIds);
      }
    } else {
      if (!onDeleteMultipleUsers) return;
      // 선택된 사용자들의 ID 수집
      console.log('🔍 userData:', userData);
      console.log('🔍 selectedItems:', selectedItems);
      const selectedUserIds = userData
        .map((user, index) => {
          console.log(`🔍 사용자 ${index}:`, user, '선택됨:', selectedItems[index]);
          return selectedItems[index] ? user.userId : null;
        })
        .filter((id): id is string => id !== null);
      console.log('🔍 최종 selectedUserIds:', selectedUserIds);
      if (selectedUserIds.length === 0) return;
      const message = `선택된 ${selectedUserIds.length}명의 사용자를 정말로 삭제하시겠습니까?`;
      if (confirm(message)) {
        onDeleteMultipleUsers(selectedUserIds);
      }
    }
  };

  // 선택된 아이템이 있는지 확인
  const hasSelectedItems = selectedItems.some((item) => item);

  return (
    <div className={clsx(baseStyles, className)}>
      <table className="w-full table-fixed">
        <colgroup>
          {isRoomPath ? (
            <>
              <col style={{ width: '20%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '30%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '15%' }} />
            </>
          ) : (
            <>
              <col style={{ width: '20%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '15%' }} />
            </>
          )}
        </colgroup>
        <thead>
          <TableHeader
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
            onBulkDelete={handleBulkDelete}
            hasSelectedItems={hasSelectedItems}
          />
        </thead>
        <tbody>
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
                  roomData={originalRoomData[index]} // 원본 API 데이터 전달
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
        </tbody>
      </table>
    </div>
  );
};

export default TableBox;
