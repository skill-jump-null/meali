import React, { useState } from 'react';
import InputField from './InputField';
import Button from '../atoms/Button';
import Label from '../atoms/Label';

export interface UserInfoFormProps {
  formData: UserFormData;
  onFormDataChange: (formData: UserFormData) => void;
  onAddressSearch?: () => void;
  className?: string;
}

export interface UserFormData {
  role: 'MENTOR' | 'MENTEE';
  name: string;
  phone: string;
  gender: 'M' | 'F';
  birthDate: string;
  postCode: string;
  address: string;
  detailAddress: string;
  school: string;
  grade: string;
}

const UserInfoForm: React.FC<UserInfoFormProps> = ({
  formData,
  onFormDataChange,
  onAddressSearch,
  className,
}) => {
  const handleRoleChange = (role: 'MENTOR' | 'MENTEE') => {
    onFormDataChange({ ...formData, role });
  };

  const handleGenderChange = (gender: 'M' | 'F') => {
    onFormDataChange({ ...formData, gender });
  };

  const handleInputChange =
    (field: keyof UserFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      onFormDataChange({ ...formData, [field]: e.target.value });
    };

  const handleAddressSearchClick = () => {
    if (onAddressSearch) {
      onAddressSearch();
    }
  };

  return (
    <div className={`space-y-6 p-6 ${className || ''}`}>
      {/* 역할 선택 */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <Label labelWeight="medium" className="mb-3 block">
            역할
          </Label>
          <div className="flex gap-2">
            <Button
              type="button"
              buttonVariant={formData.role === 'MENTOR' ? 'filled' : 'default'}
              buttonSize="md"
              onClick={() => handleRoleChange('MENTOR')}
              className="flex-1"
            >
              멘토
            </Button>
            <Button
              type="button"
              buttonVariant={formData.role === 'MENTEE' ? 'filled' : 'default'}
              buttonSize="md"
              onClick={() => handleRoleChange('MENTEE')}
              className="flex-1"
            >
              멘티
            </Button>
          </div>
        </div>
        <div></div>
      </div>

      {/* 이름 및 휴대전화 */}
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
          inputType="tel"
          inputPlaceholder="010-1234-5678"
          inputProps={{
            value: formData.phone,
            onChange: handleInputChange('phone'),
          }}
        />
      </div>

      {/* 성별 및 생년월일 */}
      <div className="grid grid-cols-2 gap-6">
        {/* 성별 선택 */}
        <div>
          <Label labelWeight="medium" className="mb-3 block">
            성별
          </Label>
          <div className="flex gap-2">
            <Button
              type="button"
              buttonVariant={formData.gender === 'M' ? 'filled' : 'default'}
              buttonSize="md"
              onClick={() => handleGenderChange('M')}
              className="flex-1"
            >
              남자
            </Button>
            <Button
              type="button"
              buttonVariant={formData.gender === 'F' ? 'filled' : 'default'}
              buttonSize="md"
              onClick={() => handleGenderChange('F')}
              className="flex-1"
            >
              여자
            </Button>
          </div>
        </div>

        {/* 생년월일 */}
        <div className="relative">
          <InputField
            labelText="생년월일"
            inputType="date"
            inputPlaceholder="2025-07-24"
            inputProps={{
              value: formData.birthDate,
              onChange: handleInputChange('birthDate'),
            }}
          />
        </div>
      </div>

      {/* 주소 */}
      <div>
        <Label labelWeight="medium" className="mb-3 block">
          주소
        </Label>
        <div className="flex gap-2 mb-3">
          <InputField
            inputPlaceholder="우편번호"
            inputProps={{
              value: formData.postCode,
              onChange: handleInputChange('postCode'),
            }}
            className="flex-1"
          />
          <Button
            type="button"
            buttonVariant="default"
            buttonSize="md"
            onClick={handleAddressSearchClick}
            className="whitespace-nowrap"
          >
            주소 검색
          </Button>
        </div>
        <InputField
          inputPlaceholder="주소"
          inputProps={{
            value: formData.address,
            onChange: handleInputChange('address'),
          }}
          className="mb-3"
        />
        <InputField
          inputPlaceholder="상세주소"
          inputProps={{
            value: formData.detailAddress,
            onChange: handleInputChange('detailAddress'),
          }}
        />
      </div>

      {/* 학교 및 학년 */}
      <div className="grid grid-cols-2 gap-4">
        <InputField
          labelText="학교"
          inputPlaceholder="학교"
          inputProps={{
            value: formData.school,
            onChange: handleInputChange('school'),
          }}
        />
        <InputField
          labelText="학년"
          inputType="number"
          inputPlaceholder="학년"
          inputProps={{
            value: formData.grade,
            onChange: handleInputChange('grade'),
          }}
        />
      </div>
    </div>
  );
};

export default UserInfoForm;
