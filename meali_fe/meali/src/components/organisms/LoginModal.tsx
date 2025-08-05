import React from 'react';
import { useForm } from 'react-hook-form';
import clsx from 'clsx';
import Button from '../atoms/Button';
import InputField from '../molecules/InputField';

interface LoginFormData {
  email: string;
  password: string;
}

export interface LoginModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onLogin?: (email: string, password: string) => void;
  isLoading?: boolean;
  className?: string;
}

const LoginModal: React.FC<LoginModalProps> = ({
  isOpen = false,
  onClose,
  onLogin,
  isLoading = false,
  className,
}) => {
  // react-hook-form 설정
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<LoginFormData>({
    mode: 'onChange', // 실시간 유효성 검사
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // 폼 제출 처리
  const onSubmit = (data: LoginFormData) => {
    onLogin?.(data.email, data.password);
  };

  // 모달이 닫힐 때 폼 초기화
  const handleClose = () => {
    reset();
    onClose?.();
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

        {/* 로그인 폼 */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* 이메일 입력 */}
          <div>
            <InputField
              labelText="이메일"
              inputPlaceholder="이메일을 입력해 주세요"
              inputType="email"
              errorText={errors.email?.message}
              inputProps={{
                ...register('email', {
                  required: '이메일을 입력해주세요.',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: '올바른 이메일 형식을 입력해주세요.',
                  },
                }),
              }}
            />
          </div>

          {/* 비밀번호 입력 */}
          <div>
            <InputField
              labelText="비밀번호"
              inputPlaceholder="비밀번호를 입력해 주세요"
              inputType="password"
              errorText={errors.password?.message}
              inputProps={{
                ...register('password', {
                  required: '비밀번호를 입력해주세요.',
                  minLength: {
                    value: 6,
                    message: '비밀번호는 6자 이상 입력해주세요.',
                  },
                }),
              }}
            />
          </div>

          {/* 로그인 버튼 */}
          <div>
            <Button
              type="submit"
              buttonVariant="filled"
              buttonSize="lg"
              disabled={isLoading || !isValid}
              className="w-full"
            >
              {isLoading ? '로그인 중...' : '로그인'}
            </Button>
          </div>
        </form>

        {/* 모달 배경 클릭 시 닫기 */}
        <div className="fixed inset-0 -z-10" onClick={handleClose} />
      </div>
    </div>
  );
};

export default LoginModal;
