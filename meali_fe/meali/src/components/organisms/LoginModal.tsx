import React, { useState } from 'react';
import clsx from 'clsx';
import { Text } from '../atoms/Text';
import InputField from '../molecules/InputField';
import Button from '../atoms/Button';

export interface LoginModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onLogin?: (email: string, password: string) => void;
  className?: string;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen = false, onClose, onLogin, className }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 이메일 핸들러
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
  };

  // 비밀번호 핸들러
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  // 로그인 처리
  const handleLogin = () => {
    if (!email || !password) {
      return;
    }

    onLogin?.(email, password);
  };

  // 모달이 닫혀있으면 렌더링하지 않음
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={clsx('bg-background rounded-lg p-8 w-full max-w-sm', className)}>
        {/* 제목 */}
        <div className="text-center mb-8">
          <img src="/src/asset/logo.png" alt="로고" className="mx-auto h-12 w-auto" />
        </div>

        {/* 이메일 입력 */}
        <div className="mb-6">
          <InputField
            labelText="이메일"
            inputPlaceholder="이메일을 입력해 주세요"
            inputType="email"
            inputProps={{
              value: email,
              onChange: handleEmailChange,
            }}
          />
        </div>

        {/* 비밀번호 입력 */}
        <div className="mb-8">
          <InputField
            labelText="비밀번호"
            inputPlaceholder="비밀번호를 입력해 주세요"
            inputType="password"
            inputProps={{
              value: password,
              onChange: handlePasswordChange,
            }}
          />
        </div>

        {/* 로그인 버튼 */}
        <div>
          <Button
            buttonVariant="filled"
            buttonSize="lg"
            onClick={handleLogin}
            disabled={!email || !password}
            className="w-full"
          >
            로그인
          </Button>
        </div>

        {/* 모달 배경 클릭 시 닫기 */}
        <div className="fixed inset-0 -z-10" onClick={onClose} />
      </div>
    </div>
  );
};

export default LoginModal;
