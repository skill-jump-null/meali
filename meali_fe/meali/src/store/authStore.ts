import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../api/auth';

// 인증 상태 타입
interface AuthState {
  user: User | null;
  status: 'idle' | 'loading' | 'authenticated' | 'guest';
  isAuthenticated: boolean; // convenience flag
  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  setStatus: (status: AuthState['status']) => void;
  setUser: (user: User | null) => void;
}

// useAuthStore
// : persist 미들웨어로 user만 localStorage 캐시 (세션 스토리지 사용 X)
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      status: 'idle',
      isAuthenticated: false,

      login: (user: User) => {
        set({ user, isAuthenticated: true, status: 'authenticated' });
      },
      logout: () => {
        set({ user: null, isAuthenticated: false, status: 'guest' });
      },
      updateUser: (updatedUser: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...updatedUser } });
        }
      },
      setStatus: (status) => set({ status, isAuthenticated: status === 'authenticated' }),
      setUser: (user) => {
        // 서버 검증 완료 후에만 authenticated 상태로 설정
        const status = get().status;
        if (user && status === 'loading') {
          // 부트스트랩 중 서버에서 받은 유저 데이터
          set({ user, isAuthenticated: true, status: 'authenticated' });
        } else if (!user) {
          // 로그아웃 또는 서버 검증 실패
          set({ user: null, isAuthenticated: false, status: 'guest' });
        } else {
          // 캐시 복원 등 기타 경우 - 인증 상태는 변경하지 않음
          set({ user });
        }
      },
    }),
    {
      name: 'auth-user-cache',
      partialize: (state) => ({ user: state.user }), // user만 저장
      // localStorage 사용 (디폴트)
      onRehydrateStorage: () => (state) => {
        // 복원 시 status는 항상 idle로 시작 (부트스트랩이 다시 검증)
        if (state) {
          state.status = 'idle';
          state.isAuthenticated = false;
        }
      },
    },
  ),
);
