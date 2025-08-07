import React from 'react';
import clsx from 'clsx';
import { useLocation } from 'react-router-dom';
import TableHeader from '../molecules/TableHeader';
import TableContent from '../molecules/TableContent';

// 방 목록 데이터 타입
interface RoomData {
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

const baseStyles = 'w-full border border-stroke rounded-lg overflow-hidden shadow-lg';

const TableBox: React.FC<TableBoxProps> = ({ className, roomData = [], userData = [] }) => {
  const location = useLocation();
  const isRoomPath = location.pathname.includes('/room');

  return (
    <div className={clsx(baseStyles, className)}>
      <table className="w-full">
        <TableHeader />
        {isRoomPath
          ? roomData.map((data, index) => (
              <TableContent
                key={index}
                title={data.title}
                mentor={data.mentor}
                mentees={data.mentees}
                startAt={data.startAt}
                expiredAt={data.expiredAt}
              />
            ))
          : userData.map((data, index) => (
              <TableContent
                key={index}
                name={data.name}
                email={data.email}
                school={data.school}
                phone={data.phone}
              />
            ))}
      </table>
    </div>
  );
};

export default TableBox;
