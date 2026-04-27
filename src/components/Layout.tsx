import React from 'react';
import type { User } from '../types';
import { LogOut, User as UserIcon, Search, Home } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
  setView: (view: 'home' | 'profile' | 'browse' | 'group') => void;
  currentView: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, setView, currentView }) => {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      <nav className="bg-white border-b border-stone-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-8">
              <div 
                className="flex items-center gap-2 cursor-pointer" 
                onClick={() => setView('home')}
              >
                <div className="w-8 h-8 bg-stone-900 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">S</span>
                </div>
                <span className="font-bold text-xl tracking-tight">StudyFinder</span>
              </div>
              
              <div className="hidden md:flex items-center gap-1">
                <NavButton 
                  active={currentView === 'home'} 
                  onClick={() => setView('home')}
                  icon={<Home className="w-4 h-4" />}
                  label="Home"
                />
                <NavButton 
                  active={currentView === 'browse'} 
                  onClick={() => setView('browse')}
                  icon={<Search className="w-4 h-4" />}
                  label="Browse"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div 
                className="flex items-center gap-3 px-3 py-1.5 rounded-full hover:bg-stone-100 cursor-pointer transition-colors"
                onClick={() => setView('profile')}
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold leading-none">{user.username}</p>
                  <p className="text-xs text-stone-500 mt-1">{user.major_name || 'No major set'}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center overflow-hidden border border-stone-300">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <UserIcon className="w-4 h-4 text-stone-500" />
                  )}
                </div>
              </div>
              <button 
                onClick={onLogout}
                className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="min-h-screen bg-stone-50">{children}</main>
    </div>
  );
};

const NavButton = ({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
      active 
        ? 'bg-stone-100 text-stone-900' 
        : 'text-stone-500 hover:text-stone-900 hover:bg-stone-50'
    }`}
  >
    {icon}
    {label}
  </button>
);
