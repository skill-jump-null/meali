import TopTabGroup, { UserRole } from '../organisms/TopTabGroup';

export interface AdminLayoutProps {
  children: React.ReactNode;
  userRole: UserRole;
  onTabChange?: (tabId: string) => void;
  className?: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  userRole,
  onTabChange,
  className,
}) => {
  return (
    <div className={`min-h-screen bg-background ${className}`}>
      {/* 상단 TopTabGroup */}
      <div className="relative z-30">
        <TopTabGroup userRole={userRole} onTabChange={onTabChange} />
      </div>
      {/* 메인 레이아웃 영역 */}
      <div className="relative">
        {/* 메인 컨텐츠 영역 */}
        <div className="min-h-[calc(100vh-80px)]">
          <div className="bg-white rounded-xl shadow-lg p-6 mx-4 min-h-[calc(100vh-120px)]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
