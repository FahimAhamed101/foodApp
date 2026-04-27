import { useState, useRef, useEffect } from 'react';
import { Bell, ChevronDown, Settings, LogOut, MessageSquare, Package, CreditCard, X } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useGetProviderProfileQuery } from '../../services/providerApi';

interface TopBarProps {
  onMenuClick?: () => void;
}

const initialNotifications = [
  { id: '1', title: 'New Order Received', message: 'You have a new order #ORD-3523 for $28.60', timestamp: '2 mins ago', isRead: false, type: 'order' },
  { id: '2', title: 'Low Stock Alert', message: 'Burger Buns inventory below 10 units', timestamp: '1 hour ago', isRead: false, type: 'system' },
  { id: '3', title: 'New Customer Review', message: 'Sarah Smith gave a 5-star review for Double Crust Pizza', timestamp: '3 hours ago', isRead: true, type: 'review' },
  { id: '4', title: 'Payout Scheduled', message: 'Next payout of $2,450.50 scheduled for Oct 30', timestamp: '5 hours ago', isRead: false, type: 'payment' },
];

export function TopBar({
  onMenuClick
}: TopBarProps) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { data: profileData } = useGetProviderProfileQuery();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);

  const profile = (profileData as any)?.data ?? profileData;
  const displayName =
    profile?.fullName ||
    profile?.name ||
    profile?.restaurantName ||
    'User';
  const displayRole = profile?.role || profile?.userType || 'Provider';
  const displayEmail = profile?.email || '';
  const avatarSrc = profile?.avatar || profile?.photo || profile?.image || '';
  const avatarFallback = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0])
    .join('') || 'NA';

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return <Package className="h-4 w-4 text-blue-600" />;
      case 'review': return <MessageSquare className="h-4 w-4 text-yellow-600" />;
      case 'payment': return <CreditCard className="h-4 w-4 text-green-600" />;
      default: return <Package className="h-4 w-4 text-gray-600" />;
    }
  };

  return <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-10 sticky top-0 z-40 shadow-sm shadow-gray-100/50">
    {/* Left: Mobile Menu & Welcome Message */}
    <div className="flex items-center gap-4">
      <button onClick={onMenuClick} className="lg:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="hidden md:block">
        <h2 className="text-xl font-black text-gray-900 tracking-tight">Welcome to the Dashboard</h2>
      </div>
    </div>

    {/* Right: Actions & Profile */}
    <div className="flex items-center gap-3 sm:gap-6">
      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className={`relative p-3 rounded-2xl transition-all duration-300 ${showNotifications ? 'bg-primary/10 text-primary scale-110 shadow-lg shadow-primary/10' : 'text-gray-400 hover:text-primary hover:bg-orange-50'}`}
        >
          <Bell className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 h-5 w-5 bg-primary text-[10px] font-black text-white rounded-full border-2 border-white flex items-center justify-center animate-bounce">
              {unreadCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 mt-4 w-[420px] bg-white/80 backdrop-blur-xl rounded-[40px] shadow-2xl shadow-gray-200/80 border border-gray-100/50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300 z-50">
            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
              <div>
                <h4 className="font-black text-gray-900 text-lg">Central Intelligence</h4>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">You have {unreadCount} unread protocols</p>
              </div>
              <button onClick={() => setShowNotifications(false)} className="p-2 hover:bg-white rounded-2xl transition-colors text-gray-400 border border-transparent hover:border-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[400px] overflow-y-auto py-2">
              {notifications.length > 0 ? (
                notifications.map(n => (
                  <button
                    key={n.id}
                    onClick={() => markAsRead(n.id)}
                    className={`w-full p-4 flex gap-4 text-left hover:bg-gray-50 transition-colors relative group ${!n.isRead ? 'bg-primary/5' : ''}`}
                  >
                    <div className={`shrink-0 h-10 w-10 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${!n.isRead ? 'bg-white shadow-sm' : 'bg-gray-100'}`}>
                      {getIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h5 className={`text-sm tracking-tight truncate ${!n.isRead ? 'font-black text-gray-900' : 'font-bold text-gray-600'}`}>{n.title}</h5>
                        <span className="text-[10px] text-gray-400 font-bold whitespace-nowrap ml-2 uppercase">{n.timestamp}</span>
                      </div>
                      <p className="text-xs text-gray-500 font-medium line-clamp-2 leading-relaxed">{n.message}</p>
                    </div>
                    {!n.isRead && (
                      <div className="absolute right-4 bottom-4 h-2 w-2 bg-primary rounded-full" />
                    )}
                  </button>
                ))
              ) : (
                <div className="p-10 text-center">
                  <Bell className="h-10 w-10 text-gray-200 mx-auto mb-4" />
                  <p className="text-sm text-gray-400 font-bold">No notifications yet</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-50">
              <button
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
                className="w-full py-3 rounded-2xl text-xs font-black uppercase tracking-widest text-primary hover:bg-primary/5 transition-all disabled:opacity-30 disabled:pointer-events-none"
              >
                Mark all as read
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="h-10 w-px bg-gray-100 hidden sm:block"></div>

      {/* Profile Dropdown */}
      <div className="relative" ref={profileRef}>
        <button
          onClick={() => setShowProfileMenu(!showProfileMenu)}
          className={`flex items-center gap-3 p-1.5 pr-4 rounded-2xl transition-all duration-300 ${showProfileMenu ? 'bg-gray-900 text-white shadow-xl shadow-gray-900/20' : 'hover:bg-gray-50'}`}
        >
          <Avatar
            src={avatarSrc}
            fallback={avatarFallback}
            size="sm"
            status="online"
          />
          <div className="hidden sm:block text-left">
            <p className={`text-sm font-black leading-none ${showProfileMenu ? 'text-white' : 'text-gray-900'}`}>
              {displayName}
            </p>
            <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${showProfileMenu ? 'text-gray-400' : 'text-gray-500'}`}>{displayRole}</p>
          </div>
          <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${showProfileMenu ? 'rotate-180' : ''}`} />
        </button>

        {showProfileMenu && (
          <div className="absolute right-0 mt-4 w-[280px] bg-white/80 backdrop-blur-xl rounded-[40px] shadow-2xl shadow-gray-200/80 border border-gray-100/50 overflow-hidden animate-in fade-in zoom-in duration-200 z-50">
            <div className="p-8 flex items-center gap-4 bg-gray-50/50 border-b border-gray-50">
              <Avatar
                src={avatarSrc}
                fallback={avatarFallback}
                size="sm"
              />
              <div>
                <h4 className="font-black text-gray-900 text-sm">{displayName}</h4>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">{displayRole}</p>
                {displayEmail && (
                  <p className="text-[10px] font-bold text-gray-400 mt-1">{displayEmail}</p>
                )}
              </div>
            </div>
            <div className="p-4 space-y-2">
              <button
                onClick={() => { navigate('/settings'); setShowProfileMenu(false); }}
                className="w-full flex items-center gap-4 px-5 py-4 rounded-3xl text-sm font-black text-gray-600 hover:bg-white hover:text-primary hover:shadow-xl hover:shadow-gray-100 transition-all group border border-transparent hover:border-gray-50"
              >
                <div className="p-2.5 bg-gray-100 rounded-2xl group-hover:bg-primary/10 group-hover:text-primary transition-all">
                  <Settings className="h-5 w-5" />
                </div>
                Settings
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-4 px-5 py-4 rounded-3xl text-sm font-black text-red-500 hover:bg-white hover:shadow-xl hover:shadow-gray-100 transition-all group border border-transparent hover:border-gray-50"
              >
                <div className="p-2.5 bg-red-50 rounded-2xl group-hover:bg-red-50 transition-all">
                  <LogOut className="h-5 w-5" />
                </div>
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  </header>;
}
