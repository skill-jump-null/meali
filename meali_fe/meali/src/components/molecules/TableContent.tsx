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

  // expired 상태 계산
  const isExpired = expiredAt ? new Date(expiredAt) < new Date() : false;

  // 방 목록 테이블 내용
  const renderRoomContent = () => (
    <tr
      className={`w-full border-t border-stroke ${
        isExpired 
          ? onSelect 
            ? (isSelected ? 'bg-primary bg-opacity-30' : 'bg-dark bg-opacity-10') 
            : isChecked 
              ? 'bg-primary bg-opacity-30' 
              : 'bg-dark bg-opacity-10'
          : onSelect 
            ? (isSelected ? 'bg-tertiary' : '') 
            : isChecked 
              ? 'bg-tertiary' 
              : ''
      }`}
    >
      <td className="text-center" style={{ width: '15%' }}>
        <div className="flex justify-center">
          <div className="inline-flex items-center px-3 py-1 bg-secondary bg-opacity-70 text-white rounded-lg text-sm font-medium">
            <span>{mentor}</span>
          </div>
        </div>
      </td>
      <td className="text-center" style={{ width: '35%' }}>
        <div className="flex justify-center flex-wrap gap-1">
          {mentees?.map((mentee, index) => (
            <div
              key={index}
              className="inline-flex items-center px-3 py-1 bg-primary bg-opacity-60 text-white rounded-lg text-sm font-medium"
            >
              <span>{mentee}</span>
            </div>
          ))}
        </div>
      </td>
      <td className="text-center" style={{ width: '20%' }}>
        <Text textVariant="title">{`${startAt} ~ ${expiredAt}`}</Text>
      </td>
      <td className="py-5 text-center" style={{ width: '20%' }}>
        <div className="flex items-center justify-center gap-2">
          {isExpired ? (
            <>
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 9l-6 6M9 9l6 6" />
              </svg>
              <span className="text-red-600 font-semibold">만료</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
              <span className="text-green-600 font-semibold">활성</span>
            </>
          )}
        </div>
      </td>
      <td className="text-center" style={{ width: '10%' }}>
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
      <td className="py-5 text-center" style={{ width: '15%' }}>
        <div className="flex justify-center">
          <div className="inline-flex items-center px-3 py-1 bg-secondary bg-opacity-70 text-white rounded-lg text-sm font-medium">
            <span>{name}</span>
          </div>
        </div>
      </td>
      <td className="text-center" style={{ width: '15%' }}>
        <Text textVariant="title">{school}</Text>
      </td>
      <td className="text-center" style={{ width: '25%' }}>
        <Text textVariant="title">{email}</Text>
      </td>
      <td className="text-center" style={{ width: '25%' }}>
        <Text textVariant="title">{phone}</Text>
      </td>
      <td className="text-center" style={{ width: '20%' }}>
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
