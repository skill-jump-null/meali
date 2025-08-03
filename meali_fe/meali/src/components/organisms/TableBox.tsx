import React from 'react';
import clsx from 'clsx';
import TableHeader from '../molecules/TableHeader';
import TableContent from '../molecules/TableContent';

export interface TableBoxProps {
  className?: string;
  tableData?: {
    mentor: string;
    email: string;
    mentees: string[];
    school: string;
    phone: string;
    startAt: string;
    expiredAt: string;
  }[];
}

const baseStyles = 'w-full border border-stroke rounded-lg overflow-hidden shadow-lg';

const TableBox: React.FC<TableBoxProps> = ({ className, tableData = [] }) => {
  return (
    <div className={clsx(baseStyles, className)}>
      <table className="w-full">
        <TableHeader />
        {tableData.map((data, index) => (
          <TableContent
            key={index}
            mentor={data.mentor}
            email={data.email}
            mentees={data.mentees}
            school={data.school}
            phone={data.phone}
            startAt={data.startAt}
            expiredAt={data.expiredAt}
          />
        ))}
      </table>
    </div>
  );
};

export default TableBox;
