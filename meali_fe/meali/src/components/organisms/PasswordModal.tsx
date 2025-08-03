import React, { useState } from 'react';
import clsx from 'clsx';
import { Text } from '../atoms/Text';
import InputField from '../molecules/InputField';
import Button from '../atoms/Button';

export interface PasswordModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onChangePassword?: (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => void;
  className?: string;
}

const PasswordModal: React.FC<PasswordModalProps> = ({
  isOpen = false,
  onClose,
  onChangePassword,
  className,
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPasswordError, setCurrentPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  // 현재 비밀번호 핸들러
  const handleCurrentPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCurrentPassword(value);

    // 에러 메시지 초기화
    if (currentPasswordError) {
      setCurrentPasswordError('');
    }
  };

  // 새로운 비밀번호 핸들러
  const handleNewPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPassword(value);

    // 비밀번호 확인과 일치하는지 검사
    if (confirmPassword && value !== confirmPassword) {
      setConfirmPasswordError('비밀번호가 일치하지 않습니다.');
    } else {
      setConfirmPasswordError('');
    }
  };

  // 비밀번호 확인 핸들러
  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmPassword(value);

    // 새로운 비밀번호와 일치하는지 검사
    if (value !== newPassword) {
      setConfirmPasswordError('비밀번호가 일치하지 않습니다.');
    } else {
      setConfirmPasswordError('');
    }
  };

  // 비밀번호 변경 처리
  const handleChangePassword = () => {
    // 유효성 검사
    if (!currentPassword) {
      setCurrentPasswordError('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (!newPassword || !confirmPassword) {
      return;
    }

    if (newPassword !== confirmPassword) {
      setConfirmPasswordError('비밀번호가 일치하지 않습니다.');
      return;
    }

    onChangePassword?.(currentPassword, newPassword, confirmPassword);
  };

  // 폼 유효성 검사
  const isFormValid = currentPassword && newPassword && confirmPassword && !confirmPasswordError;

  // 모달이 닫혀있으면 렌더링하지 않음
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={clsx('bg-background rounded-lg p-8 w-full max-w-sm', className)}>
        {/* 제목 */}
        <div className="text-center mb-8">
          <Text textVariant="heading6" className="text-text-primary">
            비밀번호 변경하기
          </Text>
        </div>

        {/* 현재 비밀번호 입력 */}
        <div className="mb-6">
          <InputField
            labelText="현재 비밀번호"
            inputPlaceholder="현재 비밀번호"
            inputType="password"
            errorText={currentPasswordError}
            inputProps={{
              value: currentPassword,
              onChange: handleCurrentPasswordChange,
            }}
          />
        </div>

        {/* 새로운 비밀번호 입력 */}
        <div className="mb-6">
          <InputField
            labelText="새로운 비밀번호"
            inputPlaceholder="새로운 비밀번호"
            inputType="password"
            inputProps={{
              value: newPassword,
              onChange: handleNewPasswordChange,
            }}
          />
        </div>

        {/* 비밀번호 확인 입력 */}
        <div className="mb-8">
          <InputField
            labelText="비밀번호 확인"
            inputPlaceholder="비밀번호 확인"
            inputType="password"
            errorText={confirmPasswordError}
            inputProps={{
              value: confirmPassword,
              onChange: handleConfirmPasswordChange,
            }}
          />
        </div>

        {/* 변경하기 버튼 */}
        <div>
          <Button
            buttonVariant="filled"
            buttonSize="lg"
            onClick={handleChangePassword}
            disabled={!isFormValid}
            className="w-full"
          >
            변경하기
          </Button>
        </div>

        {/* 모달 배경 클릭 시 닫기 */}
        <div className="fixed inset-0 -z-10" onClick={onClose} />
      </div>
    </div>
  );
};

export default PasswordModal;
