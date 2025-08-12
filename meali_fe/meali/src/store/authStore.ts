import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../api/auth';

// 인증 상태 타입
interface AuthState {
  user: User | null;
  // 초기 상태 | 서버에서 인증 확인중 | 인증 완료 | 인증되지 않음(로그아웃 상태)
  status: 'idle' | 'loading' | 'authenticated' | 'guest';
  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  setStatus: (status: AuthState['status']) => void;
  setUser: (user: User | null) => void;
}

// useAuthStore
// : persist 미들웨어로 user 정보와 인증 상태를 localStorage에 캐시
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      status: 'idle',

      login: (user: User) => {
        set({ user, status: 'authenticated' });
      },
      logout: () => {
        set({ user: null, status: 'guest' });
      },
      updateUser: (updatedUser: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...updatedUser } });
        }
      },
      setStatus: (status) => set({ status }),
      setUser: (user) => {
        const status = get().status; // 현재 상태 확인

        // 부트스트랩 중 서버에서 받은 유저 데이터
        if (user && status === 'loading') {
          set({ user, status: 'authenticated' });
          // 로그아웃 또는 서버 검증 실패
        } else if (!user && status === 'loading') {
          set({ user: null, status: 'guest' });
          // 캐시 복원 등 기타 경우 - 인증 상태는 변경하지 않음
        } else if (user) {
          set({ user });
        }
      },
    }),
    {
      name: 'auth-user', // localStorage 키
      partialize: (state) => ({
        user: state.user,
        // 인증된 상태면 저장, 그렇지 않으면 idle로 저장
        status: state.status === 'authenticated' ? 'authenticated' : 'idle',
      }),
      // localStorage 사용
      onRehydrateStorage: () => (state) => {
        // 복원 시 인증된 상태였다면 재검증을 위해 loading으로 변경
        if (state) {
          if (state.status === 'authenticated' && state.user) {
            state.status = 'loading'; // 서버 재검증 필요
          } else {
            state.status = 'idle';
          }
        }
      },
    },
  ),
);
