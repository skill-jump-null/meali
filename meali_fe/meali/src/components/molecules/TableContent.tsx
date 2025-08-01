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
  // TableHeader.tsx와 마찬가지로 수정필요!!
}) => {
  return (
    <thead className="items-center">
      <tr className="w-full">
        <th className="w-2/12 py-5">
          <Text textVariant="title">{mentor}</Text>
        </th>
        <th className="w-5/12">
          <Text textVariant="title">{email}</Text>
        </th>
        <th className="w-2/12">
          <Text textVariant="title">{mentees.join(', ')}</Text>
        </th>
        <th className="w-2/12">
          <Text textVariant="title">{school}</Text>
        </th>
        <th className="w-1/12">
          <InputButton
            inputVariant="checkboxRadio"
            type="checkbox"
            inputClassName="focus:ring !border-2"
            buttonVariant="default"
            buttonSize="sm"
            buttonChildren="수정"
            className="pe-2"
          ></InputButton>
        </th>
      </tr>
    </thead>
  );
};

export default TableContent;
