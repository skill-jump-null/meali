import React, { useState } from 'react';
import Text from '../atoms/Text';
import Button from '../atoms/Button';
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
    if (isRoomPath && roomId) {
      // 방 목록에서 수정 버튼을 클릭한 경우
      admin.goToEditRoom(roomId);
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
      <td className="w-2/12 py-5 text-center">
        <Text textVariant="title">{title}</Text>
      </td>
      <td className="w-3/12 text-center">
        <Text textVariant="title">{mentor}</Text>
      </td>
      <td className="w-3/12 text-center">
        <Text textVariant="title">{mentees?.join(', ')}</Text>
      </td>
      <td className="w-2/12 text-center">
        <Text textVariant="title">{`${startAt} ~ ${expiredAt}`}</Text>
      </td>
      <td className="w-2/12 text-center">
        <div className="flex items-center justify-center gap-2">
          <input
            type="checkbox"
            checked={onSelect ? isSelected : isChecked}
            onChange={handleCheckboxChange}
            className="w-4 h-4 border-2 border-primary text-primary focus:ring-primary"
          />
          <Button
            buttonVariant="default"
            buttonSize="sm"
            onClick={handleEditClick}
            className="hover:border-primary"
          >
            수정
          </Button>
        </div>
      </td>
    </tr>
  );

  // 멘토/멘티 목록 테이블 내용
  const renderUserContent = () => (
    <tr
      className={`w-full border-t border-stroke ${onSelect ? (isSelected ? 'bg-tertiary' : '') : isChecked ? 'bg-tertiary' : ''}`}
    >
      <td className="w-2/12 py-5 text-center">
        <Text textVariant="title">{name}</Text>
      </td>
      <td className="w-3/12 text-center">
        <Text textVariant="title">{school}</Text>
      </td>
      <td className="w-4/12 text-center">
        <Text textVariant="title">{email}</Text>
      </td>
      <td className="w-2/12 text-center">
        <Text textVariant="title">{phone}</Text>
      </td>
      <td className="w-1/12 text-center">
        <InputButton
          inputVariant="checkboxRadio"
          type="checkbox"
          inputClassName="focus:ring !border-2"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="수정"
          buttonClassName="hover:border-primary" // 여기만 특수하게 사용
          className="pe-2"
          onChange={handleCheckboxChange}
          onButtonClick={handleEditClick}
          checked={onSelect ? isSelected : isChecked}
        />
      </td>
    </tr>
  );

  return (
    <tbody className="items-center w-full">
      {isRoomPath ? renderRoomContent() : renderUserContent()}
    </tbody>
  );
};

export default TableContent;
