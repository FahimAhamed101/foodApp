import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Star,
  BarChart2,
  CreditCard,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  MessageSquare
} from 'lucide-react';

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
  isMobile?: boolean;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({
  isCollapsed = false,
  onToggle,
  isMobile = false,
  isMobileOpen = false,
  onCloseMobile
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: ShoppingBag, label: 'Orders', path: '/orders' },
    { icon: Package, label: 'Inventory', path: '/inventory' },
    { icon: MessageSquare, label: 'Messages', path: '/messages' },
    { icon: Star, label: 'Reviews', path: '/reviews' },
    { icon: BarChart2, label: 'Analytics', path: '/analytics' },
    { icon: CreditCard, label: 'Payments', path: '/payments' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen bg-white border-r border-gray-100 transition-all duration-300 ease-in-out
          ${isMobile ? (isMobileOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
          ${!isMobile && isCollapsed ? 'w-20' : 'w-64'}
          lg:translate-x-0
        `}
        style={{ width: !isMobile && isCollapsed ? '5rem' : '16rem' }}
      >
        {/* Logo Section */}
        <div className="h-16 flex items-center px-6 border-b border-gray-50">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
              <div className="h-3 w-3 bg-white rounded-full" />
            </div>
            {(!isCollapsed || isMobile) && (
              <span className="font-bold text-xl text-gray-900 tracking-tight">
                Reztro
              </span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex flex-col h-[calc(100vh-4rem)] justify-between py-6">
          <nav className="space-y-1 px-3 overflow-y-auto custom-scrollbar">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={isMobile ? onCloseMobile : undefined}
                className={`
                  group flex items-center px-3 py-2.5 rounded-lg transition-all duration-200
                  ${isActive(item.path)
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'text-gray-500 hover:bg-orange-50 hover:text-primary'}
                `}
              >
                <item.icon
                  className={`
                    h-5 w-5 shrink-0 transition-colors
                    ${isActive(item.path) ? 'text-white' : 'text-gray-400 group-hover:text-primary'}
                    ${!isCollapsed || isMobile ? 'mr-3' : 'mx-auto'}
                  `}
                />
                {(!isCollapsed || isMobile) && (
                  <span className="font-medium text-sm flex-1">
                    {item.label}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Bottom Section */}
          <div className="px-3 space-y-1 mt-auto">
            <button
              onClick={handleLogout}
              className={`
                w-full group flex items-center px-3 py-2.5 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all
                ${isCollapsed && !isMobile ? 'justify-center' : ''}
              `}
            >
              <LogOut className={`h-5 w-5 shrink-0 ${!isCollapsed || isMobile ? 'mr-3' : ''}`} />
              {(!isCollapsed || isMobile) && <span className="font-medium text-sm">Logout</span>}
            </button>

            {!isMobile && (
              <button
                onClick={onToggle}
                className="w-full flex items-center justify-center p-2 text-gray-400 hover:text-primary transition-colors mt-4"
              >
                {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}