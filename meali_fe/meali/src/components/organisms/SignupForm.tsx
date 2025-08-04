import React, { useState, ChangeEvent } from 'react';
import IconText from '../molecules/IconText';
import InputField from '../molecules/InputField';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import InputButton from '../molecules/InputButton';

export interface SignupFormProps {
  className?: string;
  onSubmit?: (data: SignupFormData) => void;
  onCancel?: () => void;
}

export interface SignupFormData {
  role: 'mentor' | 'mentee';
  name: string;
  birthday: string;
  gender: 'male' | 'female';
  postCode: string; // 이게 아닌데.... 내 맘은 이게 아닌데....
  address: string;
  detailAddress: string;
  school: string;
  grade: string;
  email: string;
  password: string;
  parentName: string;
  parentPhone: string;
  guardianName: string;
  guardianPhone: string;
}

const SignupForm: React.FC<SignupFormProps> = ({ className, onSubmit, onCancel }) => {
  // 기본 정보
  const [role, setRole] = useState<'mentor' | 'mentee'>('mentee');
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');

  // 주소 정보
  const [postCode, setPostCode] = useState('');
  const [address, setAddress] = useState('');
  const [detailAddress, setDetailAddress] = useState('');

  // 학교 정보
  const [school, setSchool] = useState('');
  const [grade, setGrade] = useState('');

  // 로그인 정보
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 보호자 정보
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');

  // 담당교사 정보
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');

  const handleSubmit = () => {
    onSubmit?.({
      role,
      name,
      birthday,
      gender,
      postCode,
      address,
      detailAddress,
      school,
      grade,
      email,
      password,
      parentName,
      parentPhone,
      guardianName,
      guardianPhone,
    });
  };

  return (
    <div className="w-full p-8 space-y-8">
      <IconText
        iconName="UserIcon"
        textChildren="회원가입"
        textVariant="heading6"
        className="mb-8 text-dark"
      />

      <div className="border-t border-stroke pt-6 mb-6">
        <h2 className="text-lg font-semibold text-dark">기본 인적사항</h2>
      </div>
      <div className="space-y-6">
        <div className="flex gap-4">
          <div className="flex-1 space-y-2">
            <label className="block font-medium text-text-primary">
              역할<span className="text-red ml-1">*</span>
            </label>
            <div className="flex gap-4">
              <Button
                buttonVariant={role === 'mentor' ? 'filled' : 'default'}
                buttonSize="md"
                onClick={() => setRole('mentor')}
                className="w-full"
              >
                멘토
              </Button>
              <Button
                buttonVariant={role === 'mentee' ? 'filled' : 'default'}
                buttonSize="md"
                onClick={() => setRole('mentee')}
                className="w-full"
              >
                멘티
              </Button>
            </div>
          </div>

          <div className="flex-1 space-y-2">
            <label className="block font-medium">
              성별<span className="text-red ml-1">*</span>
            </label>
            <div className="flex gap-4">
              <Button
                buttonVariant={gender === 'male' ? 'filled' : 'default'}
                buttonSize="md"
                onClick={() => setGender('male')}
                className="w-full"
              >
                남자
              </Button>
              <Button
                buttonVariant={gender === 'female' ? 'filled' : 'default'}
                buttonSize="md"
                onClick={() => setGender('female')}
                className="w-full"
              >
                여자
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <InputField
            labelText="이름"
            inputVariant="defaultText"
            inputPlaceholder="이름을 입력해 주세요"
            isRequired
            inputProps={{
              value: name,
              onChange: (e: ChangeEvent<HTMLInputElement>) => setName(e.target.value),
            }}
            className="flex-1"
          />

          <InputField
            labelText="생년월일"
            inputType="date"
            isRequired
            inputProps={{
              value: birthday,
              onChange: (e: ChangeEvent<HTMLInputElement>) => setBirthday(e.target.value),
            }}
            className="flex-1"
          />
        </div>
      </div>

      {/* 주소 */}
      <div className="space-y-4">
        <div className="flex-1">
          <label className="block font-medium mb-2">
            우편번호<span className="text-red ml-1">*</span>
          </label>
          <InputButton
            inputVariant="defaultText"
            inputPlaceholder="우편번호 검색하기"
            inputClassName="flex-1"
            buttonVariant="default"
            buttonSize="md"
            buttonChildren="주소 검색"
            buttonClassName="whitespace-nowrap"
            className="w-full"
            type="text"
            value={postCode}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setPostCode(e.target.value)}
            onButtonClick={() => {
              /* 주소 검색 로직 */
            }}
          />
        </div>
        <div className="flex-1">
          <Input
            inputVariant="defaultText"
            inputPlaceholder="주소"
            className="w-full mb-4"
            value={address}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setAddress(e.target.value)}
          />
          <Input
            inputVariant="defaultText"
            inputPlaceholder="상세주소 입력하기"
            className="w-full"
            value={detailAddress}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setDetailAddress(e.target.value)}
          />
        </div>
      </div>

      {/* 학교 정보 */}
      <div className="flex gap-4">
        <InputField
          labelText="학교"
          inputVariant="defaultText"
          inputPlaceholder="학교명"
          isRequired
          inputProps={{
            value: school,
            onChange: (e: ChangeEvent<HTMLInputElement>) => setSchool(e.target.value),
          }}
          className="flex-1"
        />
        <InputField
          labelText="학년"
          inputVariant="defaultText"
          inputPlaceholder="학년"
          isRequired
          inputProps={{
            value: grade,
            onChange: (e: ChangeEvent<HTMLInputElement>) => setGrade(e.target.value),
          }}
          className="flex-1"
        />
      </div>

      <div className="border-t border-stroke pt-6 mb-6">
        <h2 className="text-lg font-semibold text-dark">로그인 정보</h2>
      </div>
      <div className="flex gap-6">
        <InputField
          labelText="이메일"
          inputType="email"
          inputPlaceholder="이메일을 입력해 주세요"
          isRequired
          inputProps={{
            value: email,
            onChange: (e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value),
          }}
          className="flex-1"
        />
        <InputField
          labelText="비밀번호"
          inputType="password"
          inputPlaceholder="비밀번호를 변경하기"
          isRequired
          inputProps={{
            value: password,
            onChange: (e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value),
          }}
          className="flex-1"
        />
      </div>

      <div className="border-t border-stroke pt-6 mb-6">
        <h2 className="text-lg font-semibold text-dark">보호자 정보</h2>
      </div>
      <div className="space-y-6 mb-6">
        <div className="flex gap-4">
          <InputField
            labelText="보호자 이름"
            inputVariant="defaultText"
            inputPlaceholder="보호자 이름"
            isRequired={role !== 'mentor'}
            inputProps={{
              value: parentName,
              onChange: (e: ChangeEvent<HTMLInputElement>) => setParentName(e.target.value),
              disabled: (role === 'mentor'),
              className: role === 'mentor' ? 'bg-gray' : ''
            }}
            className="flex-1"
          />
          <InputField
            labelText="보호자 휴대전화"
            inputVariant="defaultText"
            inputPlaceholder="010-0000-0000"
            isRequired={role !== 'mentor'}
            inputProps={{
              value: parentPhone,
              onChange: (e: ChangeEvent<HTMLInputElement>) => setParentPhone(e.target.value),
              disabled: (role === 'mentor'),
              className: role === 'mentor' ? 'bg-gray' : ''
            }}
            className="flex-1"
          />
        </div>
        <div className="border-t border-stroke pt-6 mb-6">
        <h2 className="text-lg font-semibold text-dark">담당교사 정보</h2>
      </div>
        <div className="flex gap-6  mb-6">
          <InputField
            labelText="담당교사 이름"
            inputVariant="defaultText"
            inputPlaceholder="담당교사 이름"
            isRequired={role !== 'mentor'}
            inputProps={{
              value: guardianName,
              onChange: (e: ChangeEvent<HTMLInputElement>) => setGuardianName(e.target.value),
              disabled: (role === 'mentor'),
              className: role === 'mentor' ? 'bg-gray' : ''
            }}
            className="flex-1"
          />
          <InputField
            labelText="담당교사 휴대전화"
            inputVariant="defaultText"
            inputPlaceholder="010-0000-0000"
            isRequired={role !== 'mentor'}
            inputProps={{
              value: guardianPhone,
              onChange: (e: ChangeEvent<HTMLInputElement>) => setGuardianPhone(e.target.value),
              disabled: (role === 'mentor'),
              className: role === 'mentor' ? 'bg-gray' : ''
            }}
            className="flex-1"
          />
        </div>
      </div>

      {/* 버튼 영역 */}
      <div className="flex gap-4 pt-4">
        <Button buttonVariant="default" buttonSize="lg" className="flex-1 bg-gray hover:bg-stroke text-text-primary" onClick={onCancel}>
          취소
        </Button>
        <Button buttonVariant="filled" buttonSize="lg" className="flex-1 bg-primary hover:bg-primaryDark text-white" onClick={handleSubmit}>
          회원가입
        </Button>
      </div>
    </div>
  );
};

export default SignupForm;
