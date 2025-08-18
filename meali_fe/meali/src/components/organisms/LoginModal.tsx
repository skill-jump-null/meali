import React from 'react';
import clsx from 'clsx';
import { useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import { useLogin } from '../../api/auth';
import { useAppNavigate } from '../../router/hooks';
import { useAuthStore } from '../../store/authStore';
import Button from '../atoms/Button';
import InputField from '../molecules/InputField';
import logo from '../../asset/logo.png';

interface LoginFormData {
  email: string;
  password: string;
}

export interface LoginModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void; // 로그인 성공 시 콜백
  className?: string;
}

const LoginModal: React.FC<LoginModalProps> = ({
  isOpen = false,
  onClose,
  onSuccess,
  className,
}) => {
  const loginMutation = useLogin();
  const navigate = useAppNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const {
    // react-hook-form 설정
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<LoginFormData>({
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // 폼 제출 처리
  const onSubmit = async (data: LoginFormData) => {
    try {
      queryClient.clear(); // 로그인 전 기존 캐시 초기화

      // 로그인 실행
      const response = await loginMutation.mutateAsync({
        email: data.email,
        password: data.password,
      });

      // 로그인 성공 시
      reset(); // 폼 초기화
      onSuccess?.(); // 성공 콜백 호출
      onClose?.(); // 모달 닫기

      // 사용자 역할에 따른 리다이렉트
      setTimeout(() => {
        if (response.data.user.role === 'ADMIN') {
          navigate.admin.goToRooms();
        } else {
          navigate.goToDashboard();
        }
      }, 100);
    } catch (error) {
      console.error('로그인 실패: ', error);
    }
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
        {/* 로고 영역 */}
        <div className="text-center mb-8">
          <img src={logo} alt="로고" className="mx-auto h-12 w-auto" />
        </div>

        {/* 로그인 폼 영역 */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* 이메일 */}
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

          {/* 비밀번호 */}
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

          {/* 로그인 버튼 영역 */}
          <div>
            <Button
              type="submit"
              buttonVariant="filled"
              buttonSize="lg"
              disabled={loginMutation.isPending || !isValid}
              className="w-full"
            >
              {loginMutation.isPending ? '로그인 중' : '로그인'}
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
