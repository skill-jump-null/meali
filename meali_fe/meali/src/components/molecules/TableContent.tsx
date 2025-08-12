import React, { useState } from 'react';
import Text from '../atoms/Text';
import InputButton from './InputButton';
import { useLocation } from 'react-router-dom';
import { useAppNavigate } from '@/router/hooks';

export interface TableContentProps {
  // 공통 필드
  className?: string;
  isSelected?: boolean;
  onSelect?: () => void;

  // 방 목록용 필드
  roomId?: string; // 방 편집을 위한 roomId 추가
  title?: string;
  mentor?: string;
  mentees?: string[];
  startAt?: string;
  expiredAt?: string;

  // 방 수정을 위한 전체 방 데이터
  roomData?: any; // 원본 API 데이터

  // 멘토/멘티 목록용 필드
  name?: string;
  email?: string;
  school?: string;
  phone?: string;
}

const TableContent: React.FC<TableContentProps> = ({
  roomId,
  title = 'Room Title',
  mentor = 'Mentor',
  mentees = ['Mentee1', 'Mentee2'],
  startAt = '2022-02-02',
  expiredAt = '2022-02-02',
  roomData, // 원본 API 데이터
  name = 'Name',
  email = 'Email',
  school = 'School',
  phone = '010-3537-7628',
  isSelected = false,
  onSelect,
}) => {
  const location = useLocation();
  const { admin } = useAppNavigate();
  const isRoomPath = location.pathname.includes('/room');
  const [isChecked, setIsChecked] = useState(false);

  const handleCheckboxChange = () => {
    if (onSelect) {
      onSelect();
    } else {
      setIsChecked(!isChecked);
    }
  };

  const handleEditClick = () => {
    console.log(
      'handleEditClick - isRoomPath:',
      isRoomPath,
      'roomId:',
      roomId,
      'roomData:',
      roomData,
    );
    if (isRoomPath && roomId) {
      // 방 목록에서 수정 버튼을 클릭한 경우
      admin.goToEditRoom(roomId, roomData);
    } else {
      // 멘토/멘티 목록에서는 아직 편집 기능 없음
      alert('편집 기능은 준비 중입니다.');
    }
  };

  // 방 목록 테이블 내용
  const renderRoomContent = () => (
    <tr
      className={`w-full border-t border-stroke ${onSelect ? (isSelected ? 'bg-tertiary' : '') : isChecked ? 'bg-tertiary' : ''}`}
    >
      <td className="py-5 text-center" style={{ width: '20%' }}>
        <Text textVariant="title">{title}</Text>
      </td>
      <td className="text-center" style={{ width: '15%' }}>
        <Text textVariant="title">{mentor}</Text>
      </td>
      <td className="text-center" style={{ width: '30%' }}>
        <Text textVariant="title">{mentees?.join(', ')}</Text>
      </td>
      <td className="text-center" style={{ width: '20%' }}>
        <Text textVariant="title">{`${startAt} ~ ${expiredAt}`}</Text>
      </td>
      <td className="text-center" style={{ width: '15%' }}>
        <InputButton
          inputVariant="checkboxRadio"
          type="checkbox"
          inputClassName="w-4 h-4 border-2 border-primary text-primary focus:ring-primary"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="수정"
          buttonClassName="hover:border-primary"
          className="pe-2"
          checked={onSelect ? isSelected : isChecked}
          onChange={handleCheckboxChange}
          onButtonClick={handleEditClick}
        />
      </td>
    </tr>
  );

  // 멘토/멘티 목록 테이블 내용
  const renderUserContent = () => (
    <tr
      className={`w-full border-t border-stroke ${onSelect ? (isSelected ? 'bg-tertiary' : '') : isChecked ? 'bg-tertiary' : ''}`}
    >
      <td className="py-5 text-center" style={{ width: '20%' }}>
        <Text textVariant="title">{name}</Text>
      </td>
      <td className="text-center" style={{ width: '25%' }}>
        <Text textVariant="title">{school}</Text>
      </td>
      <td className="text-center" style={{ width: '25%' }}>
        <Text textVariant="title">{email}</Text>
      </td>
      <td className="text-center" style={{ width: '15%' }}>
        <Text textVariant="title">{phone}</Text>
      </td>
      <td className="text-center" style={{ width: '15%' }}>
        <InputButton
          inputVariant="checkboxRadio"
          type="checkbox"
          inputClassName="w-4 h-4 border-2 border-primary text-primary focus:ring-primary"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="수정"
          buttonClassName="hover:border-primary"
          className="pe-2"
          checked={onSelect ? isSelected : isChecked}
          onChange={handleCheckboxChange}
          onButtonClick={handleEditClick}
        />
      </td>
    </tr>
  );

  return isRoomPath ? renderRoomContent() : renderUserContent();
};

export default TableContent;
