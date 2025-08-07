import React from 'react';
import Text from '../atoms/Text';
import InputButton from './InputButton';
import { useLocation } from 'react-router-dom';

export interface TableContentProps {
  // 공통 필드
  className?: string;

  // 방 목록용 필드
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
  title = 'Room Title',
  mentor = 'Mentor',
  mentees = ['Mentee1', 'Mentee2'],
  startAt = '2022-02-02',
  expiredAt = '2022-02-02',
  name = 'Name',
  email = 'Email',
  school = 'School',
  phone = '010-3537-7628',
}) => {
  const location = useLocation();
  const isRoomPath = location.pathname.includes('/room');

  // 방 목록 테이블 내용
  const renderRoomContent = () => (
    <tr className="w-full border-t border-stroke">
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
        <InputButton
          inputVariant="checkboxRadio"
          type="checkbox"
          inputClassName="focus:ring !border-2"
          buttonVariant="default"
          buttonSize="sm"
          buttonChildren="수정"
          className="pe-2"
        />
      </td>
    </tr>
  );

  // 멘토/멘티 목록 테이블 내용
  const renderUserContent = () => (
    <tr className="w-full border-t border-stroke">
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
          className="pe-2"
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
