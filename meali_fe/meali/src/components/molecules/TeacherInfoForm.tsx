import React from 'react';
import InputField from './InputField';

export interface TeacherInfoFormProps {
  formData: TeacherFormData;
  onFormDataChange: (formData: TeacherFormData) => void;
  className?: string;
}

export interface TeacherFormData {
  name: string;
  phone: string;
}

const TeacherInfoForm: React.FC<TeacherInfoFormProps> = ({
  formData,
  onFormDataChange,
  className,
}) => {
  const handleInputChange =
    (field: keyof TeacherFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      onFormDataChange({ ...formData, [field]: e.target.value });
    };

  return (
    <div className={`space-y-6 p-6 ${className || ''}`}>
      {/* 선생님 이름 및 휴대전화 */}
      <div className="grid grid-cols-2 gap-4">
        <InputField
          labelText="이름"
          inputPlaceholder="이름"
          inputProps={{
            value: formData.name,
            onChange: handleInputChange('name'),
          }}
        />
        <InputField
          labelText="휴대전화"
          inputPlaceholder="010-1234-5678"
          inputProps={{
            value: formData.phone,
            onChange: handleInputChange('phone'),
          }}
        />
      </div>
    </div>
  );
};

export default TeacherInfoForm;
