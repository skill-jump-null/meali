import React, { useState } from 'react';
import UserInfoForm, { UserFormData } from '../molecules/UserInfoForm';
import GuardianInfoForm, { GuardianFormData } from '../molecules/GuardianInfoForm';
import TeacherInfoForm, { TeacherFormData } from '../molecules/TeacherInfoForm';
import LoginInfoForm, { LoginFormData } from '../molecules/LoginInfoForm';
import Button from '../atoms/Button';
import IconText from '../molecules/IconText';

export interface SignupFormProps {
  onSubmit?: (data: any) => void;
  className?: string;
  onCancel?: () => void;
}

const SignupForm: React.FC<SignupFormProps> = ({ onSubmit, className, onCancel }) => {
  const [userFormData, setUserFormData] = useState<UserFormData>({
    role: 'mentee',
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

  // API 스펙에 맞는 데이터 변환 함수
  const convertToApiFormat = (
    userData: any,
    loginData: any,
    guardianData: any,
    teacherData: any,
  ) => {
    const apiData: any = {
      email: loginData.email,
      password: loginData.password,
      name: userData.name,
      phoneNumber: userData.phone,
      school: userData.school,
      grade: userData.grade,
      birth: userData.birthDate,
      sex: userData.gender === '남자' ? 'M' : 'F',
      role: userData.role === '멘토' ? 'mentor' : 'mentee',
    };

    // 멘티인 경우 보호자와 담당교사 정보 추가
    if (userData.role === '멘티') {
      apiData.parent = {
        name: guardianData.name,
        phoneNumber: guardianData.phone,
        relation: guardianData.relationship,
      };
      apiData.teacher = {
        name: teacherData.name,
        phoneNumber: teacherData.phone,
      };
    }

    return apiData;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // API 스펙에 맞는 데이터로 변환
      const apiFormattedData = convertToApiFormat(
        userFormData,
        guardianFormData,
        teacherFormData,
        loginFormData,
      );

      // API 요청 보내기
      const response = await fetch('http://i13a407.p.ssafy.io:8080/api/admin/users/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiFormattedData),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('회원가입 성공:', result);

        // 성공 시 onSubmit 콜백 호출 (부모 컴포넌트에서 후속 처리)
        if (onSubmit) {
          onSubmit(result);
        }
      } else {
        const errorData = await response.json();
        console.error('회원가입 실패:', errorData);
        // 에러 처리 로직 추가 가능 (예: 에러 메시지 표시)
      }
    } catch (error) {
      console.error('네트워크 오류:', error);
      // 네트워크 에러 처리 로직 추가 가능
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

        {userFormData.role === 'mentee' && (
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
          >
            회원가입
          </Button>
        </div>
      </form>
    </div>
  );
};

export default SignupForm;
