import React from 'react';
import InputField from './InputField';

export interface GuardianInfoFormProps {
  formData: GuardianFormData;
  onFormDataChange: (formData: GuardianFormData) => void;
  className?: string;
}

export interface GuardianFormData {
  name: string;
  phone: string;
  relationship: string;
}

const GuardianInfoForm: React.FC<GuardianInfoFormProps> = ({
  formData,
  onFormDataChange,
  className,
}) => {
  const handleInputChange =
    (field: keyof GuardianFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      onFormDataChange({ ...formData, [field]: e.target.value });
    };

  return (
    <div className={`space-y-6 p-6 ${className || ''}`}>
      {/* 보호자 이름 및 관계 */}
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
          labelText="관계"
          inputPlaceholder="관계"
          inputProps={{
            value: formData.relationship,
            onChange: handleInputChange('relationship'),
          }}
        />
      </div>

      {/* 휴대전화 */}
      <div className="grid grid-cols-2 gap-4">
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

export default GuardianInfoForm;
