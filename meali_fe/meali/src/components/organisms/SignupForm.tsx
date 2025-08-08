import React, { useState } from 'react';
import UserInfoForm, { UserFormData } from '../molecules/UserInfoForm';
import GuardianInfoForm, { GuardianFormData } from '../molecules/GuardianInfoForm';
import TeacherInfoForm, { TeacherFormData } from '../molecules/TeacherInfoForm';
import LoginInfoForm, { LoginFormData } from '../molecules/LoginInfoForm';
import Button from '../atoms/Button';
import IconText from '../molecules/IconText';
import { FormData } from '@/api/admin';

export interface SignupFormProps {
  onSubmit?: (data: FormData) => void;
  className?: string;
  onCancel?: () => void;
  isLoading?: boolean;
  initialRole?: 'MENTOR' | 'MENTEE';
}

const SignupForm: React.FC<SignupFormProps> = ({
  onSubmit,
  className,
  onCancel,
  isLoading = false,
  initialRole = 'MENTEE',
}) => {
  const [userFormData, setUserFormData] = useState<UserFormData>({
    role: initialRole,
    name: '',
    phone: '',
    gender: 'M',
    birthDate: '',
    postCode: '',
    address: '',
    detailAddress: '',
    school: '',
    grade: '',
  });

  const [loginFormData, setLoginFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });

  const [guardianFormData, setGuardianFormData] = useState<GuardianFormData>({
    name: '',
    phone: '',
    relationship: '',
  });

  const [teacherFormData, setTeacherFormData] = useState<TeacherFormData>({
    name: '',
    phone: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formData: FormData = {
      userInfo: userFormData,
      loginInfo: loginFormData,
      guardianInfo: userFormData.role === 'MENTEE' ? guardianFormData : undefined,
      teacherInfo: userFormData.role === 'MENTEE' ? teacherFormData : undefined,
    };

    // 부모 컴포넌트로 폼 데이터 전달
    if (onSubmit) {
      onSubmit(formData);
    }
  };

  return (
    // 회원가입
    <div className={`w-full p-8 space-y-8 ${className || ''}`}>
      <IconText
        iconName="UserIcon"
        textChildren="회원가입"
        textVariant="heading6"
        className="mb-8 text-dark"
      />

      {/* 기본 인적사항 소제목 */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border-t border-stroke pt-4 mb-2">
          <h2 className="text-lg font-semibold text-dark">기본 인적사항</h2>
        </div>

        <UserInfoForm formData={userFormData} onFormDataChange={setUserFormData} />

        <div className="border-t border-stroke pt-4 mb-2">
          <h2 className="text-lg font-semibold text-dark">로그인 정보</h2>
        </div>
        <LoginInfoForm formData={loginFormData} onFormDataChange={setLoginFormData} />

        {userFormData.role === 'MENTEE' && (
          <>
            <div className="border-t border-stroke pt-4 mb-2">
              <h2 className="text-lg font-semibold text-dark">보호자 정보</h2>
            </div>
            <GuardianInfoForm formData={guardianFormData} onFormDataChange={setGuardianFormData} />

            <div className="border-t border-stroke pt-4 mb-2">
              <h2 className="text-lg font-semibold text-dark">담당교사 정보</h2>
            </div>
            <TeacherInfoForm formData={teacherFormData} onFormDataChange={setTeacherFormData} />
          </>
        )}

        <div className="flex gap-4 pt-4">
          <Button
            buttonVariant="default"
            buttonSize="lg"
            className="flex-1 bg-gray hover:bg-stroke text-text-primary"
            onClick={onCancel}
          >
            취소
          </Button>
          <Button
            buttonVariant="filled"
            buttonSize="lg"
            className="flex-1 bg-primary hover:bg-primaryDark text-white"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? '처리중...' : '회원가입'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default SignupForm;
