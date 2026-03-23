import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface SidebarProps {
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const navItems = [
    { path: '/consult/new', label: '새 상담', icon: '✏️' },
    { path: '/dashboard', label: '대시보드', icon: '🏠' },
    { path: '/dashboard?tab=active', label: '진행 중', icon: '⏳' },
    { path: '/dashboard?tab=completed', label: '완료', icon: '✅' },
    { path: '/references', label: '레퍼런스', icon: '📚' },
    { path: '/settings', label: '설정', icon: '⚙️' },
  ];

  const isActive = (path: string) => {
    const basePath = path.split('?')[0];
    return location.pathname === basePath;
  };

  return (
    <aside className={`w-64 bg-primary-900 text-white flex flex-col min-h-screen ${className}`}>
      {/* 로고 */}
      <div className="p-6 border-b border-primary-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-xl">
            ⚖️
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">뱅크법률집사</h1>
            <p className="text-xs text-primary-300">Bank Legal Assistant</p>
          </div>
        </div>
      </div>

      {/* 사용자 정보 */}
      {user && (
        <div className="px-6 py-4 border-b border-primary-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent/30 flex items-center justify-center text-sm font-bold">
              {user.userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.userName}</p>
              <p className="text-xs text-primary-300 truncate">{user.orgName}</p>
            </div>
          </div>
        </div>
      )}

      {/* 네비게이션 */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors duration-150 text-sm font-medium ${
                  isActive(item.path)
                    ? 'bg-accent text-white'
                    : 'text-primary-200 hover:bg-primary-800 hover:text-white'
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* 로그아웃 */}
      <div className="p-4 border-t border-primary-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-primary-300 hover:bg-primary-800 hover:text-white transition-colors duration-150"
        >
          <span>🚪</span>
          로그아웃
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
