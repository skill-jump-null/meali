import React from 'react';
// import clsx from 'clsx';
import Text from '../atoms/Text';
import InputButton from './InputButton';
// import { useLocation } from 'react-router-dom';

export interface TableContentProps {
  mentor?: string;
  email?: string;
  mentees?: string[];
  // API랑 비교하면서 변경할 것 멘티 구조가 다르다
  school?: string;
  phone?: string;
  startAt?: string;
  expiredAt?: string;
  className?: string;
}

// const baseStyles = 'w-full flex items-center bg-primary';

const TableContent: React.FC<TableContentProps> = ({
  mentor = 'Mentor',
  email = 'Email',
  mentees = ['Mentee1', 'Mentee2'],
  school = 'School',
  phone = '010-3537-7628',
  startAt = '2022-02-02',
  expiredAt = '2022-02-02',
  // TableHeader.tsx와 마찬가지로 어느 페이지에서 사용되었나에 따라 수정필요!!
  // 방식도 동일하다.
}) => {
  return (
    <tbody className="items-center w-full">
      <tr className="w-full border-t border-stroke">
        <td className="w-2/12 py-5 text-center">
          <Text textVariant="title">{mentor}</Text>
        </td>
        <td className="w-5/12 text-center">
          <Text textVariant="title">{email}</Text>
        </td>
        <td className="w-2/12 text-center">
          <Text textVariant="title">{mentees.join(', ')}</Text>
        </td>
        <td className="w-2/12 text-center">
          <Text textVariant="title">{school}</Text>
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
          ></InputButton>
        </td>
      </tr>
    </tbody>
  );
};

export default TableContent;
