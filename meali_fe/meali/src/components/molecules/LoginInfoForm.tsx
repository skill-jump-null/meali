import React from 'react';
import InputField from './InputField';

export interface LoginInfoFormProps {
  formData: LoginFormData;
  onFormDataChange: (formData: LoginFormData) => void;
  onSubmit?: (formData: LoginFormData) => void;
  className?: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

const LoginInfoForm: React.FC<LoginInfoFormProps> = ({
  formData,
  onFormDataChange,
  onSubmit,
  className,
}) => {
  const handleInputChange =
    (field: keyof LoginFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      onFormDataChange({ ...formData, [field]: e.target.value });
    };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(formData);
    }
  };

  return (
    <form
      id="login-info-form"
      onSubmit={handleSubmit}
      className={`space-y-6 p-6 ${className || ''}`}
    >
      {/* 이메일 및 비밀번호 */}
      <div className="grid grid-cols-1 gap-4">
        <InputField
          labelText="이메일"
          inputType="email"
          inputPlaceholder="example@email.com"
          inputProps={{
            value: formData.email,
            onChange: handleInputChange('email'),
          }}
        />
        <InputField
          labelText="비밀번호"
          inputType="password"
          inputPlaceholder="비밀번호를 입력하세요"
          inputProps={{
            value: formData.password,
            onChange: handleInputChange('password'),
          }}
        />
      </div>
    </form>
  );
};

export default LoginInfoForm;
