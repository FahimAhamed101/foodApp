import React from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
interface TopBarProps {
  onMenuClick?: () => void;
}
export function TopBar({
  onMenuClick
}: TopBarProps) {
  return <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
      {/* Left: Mobile Menu Button & Search */}
      <div className="flex items-center flex-1 gap-4">
        <button onClick={onMenuClick} className="lg:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-lg">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="hidden md:flex items-center max-w-md w-full relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input type="text" placeholder="Search anything..." className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all" />
        </div>
      </div>

      {/* Right: Actions & Profile */}
      <div className="flex items-center gap-3 sm:gap-6">
        <button className="relative p-2 text-gray-400 hover:text-primary hover:bg-orange-50 rounded-full transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>

        <button className="flex items-center gap-3 hover:bg-gray-50 p-1.5 pr-3 rounded-full transition-colors">
          <Avatar src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" fallback="OL" size="sm" status="online" />
          <div className="hidden sm:block text-left">
            <p className="text-sm font-semibold text-gray-900 leading-none">
              Orlando Laurentius
            </p>
            <p className="text-xs text-gray-500 mt-1">Admin</p>
          </div>
          <ChevronDown className="h-4 w-4 text-gray-400 hidden sm:block" />
        </button>
      </div>
    </header>;
}