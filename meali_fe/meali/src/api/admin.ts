import { useMutation } from '@tanstack/react-query';
import { API_CONFIG, createApiUrl, createAuthHeaders } from '../config/api';

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  phoneNumber: string;
  school: string;
  grade: string;
  birth: string;
  sex: 'M' | 'F';
  role: 'MENTOR' | 'MENTEE';
  parent?: {
    name: string;
    phoneNumber: string;
    relation: string;
  };
  teacher?: {
    name: string;
    phoneNumber: string;
  };
}

export interface SignupResponse {
  success: boolean;
  message: string;
  data: {
    userId: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface ApiError {
  success: false;
  errorCode: string;
  message: string;
}

// 폼 데이터 타입 정의 (UI에서 사용)
export interface FormData {
  userInfo: {
    role: 'MENTOR' | 'MENTEE';
    name: string;
    phone: string;
    gender: 'M' | 'F';
    birthDate: string;
    school: string;
    grade: string;
  };
  loginInfo: {
    email: string;
    password: string;
  };
  guardianInfo?: {
    name: string;
    phone: string;
    relationship: string;
  };
  teacherInfo?: {
    name: string;
    phone: string;
  };
}

// 폼 데이터를 API 스펙으로 변환하는 함수
export const convertToApiFormat = (formData: FormData): SignupRequest => {
  const { userInfo, loginInfo, guardianInfo, teacherInfo } = formData;

  const apiData: SignupRequest = {
    email: loginInfo.email,
    password: loginInfo.password,
    name: userInfo.name,
    phoneNumber: userInfo.phone,
    school: userInfo.school,
    grade: userInfo.grade,
    birth: userInfo.birthDate,
    sex: userInfo.gender, // 이미 'M' | 'F' 타입
    role: userInfo.role, // 이미 'mentor' | 'mentee' 타입
  };

  // 멘티인 경우 보호자와 담당교사 정보 추가
  if (userInfo.role === 'MENTEE') {
    if (guardianInfo) {
      apiData.parent = {
        name: guardianInfo.name,
        phoneNumber: guardianInfo.phone,
        relation: guardianInfo.relationship,
      };
    }
    if (teacherInfo) {
      apiData.teacher = {
        name: teacherInfo.name,
        phoneNumber: teacherInfo.phone,
      };
    }
  }

  return apiData;
};

export const signupApi = async (signupData: SignupRequest): Promise<SignupResponse> => {
  const response = await fetch(createApiUrl(API_CONFIG.ENDPOINTS.ADMIN.SIGNUP), {
    method: 'POST',
    headers: createAuthHeaders(),
    body: JSON.stringify(signupData),
  });

  const data = await response.json();
  console.log('회원가입 응답:', data);

  if (!response.ok) {
    throw new Error(data.message || '회원가입에 실패했습니다.');
  }

  return data;
};

// 회원가입 Hook
export const useSignup = () => {
  return useMutation<SignupResponse, Error, SignupRequest>({
    mutationFn: signupApi,
    onSuccess: (data) => {
      console.log('회원가입 성공:', data);
    },
    onError: (error) => {
      console.error('회원가입 실패:', error);
    },
  });
};
