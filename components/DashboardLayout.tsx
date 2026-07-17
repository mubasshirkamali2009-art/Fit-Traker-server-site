'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { authClient } from '@/lib/auth-client';
import { 
  LayoutDashboard, 
  Utensils, 
  Brain, 
  Dumbbell, 
  TrendingUp, 
  Camera, 
  User, 
  LogOut,
  Sparkles,
  Wifi,
  WifiOff
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { userSession, profile, isDbConnected } = useApp();

  const handleLogout = async () => {
    await authClient.signOut();
    router.push('/');
  };

  const menuItems = [
    {
      name: 'Overview',
      path: '/dashboard',
      icon: LayoutDashboard,
      color: 'text-brand-green',
      hoverBg: 'hover:bg-brand-tint-green hover:text-brand-green'
    },
    {
      name: 'Nutrition Logger',
      path: '/nutrition',
      icon: Utensils,
      color: 'text-brand-green',
      hoverBg: 'hover:bg-brand-tint-green hover:text-brand-green'
    },
    {
      name: 'AI Workout Coach',
      path: '/workout',
      icon: Brain,
      color: 'text-brand-purple',
      hoverBg: 'hover:bg-brand-tint-purple hover:text-brand-purple'
    },
    {
      name: 'Routines Vault',
      path: '/routine/manage',
      icon: Dumbbell,
      color: 'text-brand-green',
      hoverBg: 'hover:bg-brand-tint-green hover:text-brand-green'
    },
    {
      name: 'Weight History',
      path: '/progress/history',
      icon: TrendingUp,
      color: 'text-brand-black',
      hoverBg: 'hover:bg-gray-100 hover:text-brand-black'
    },
    {
      name: 'Progress Photos',
      path: '/progress/photos',
      icon: Camera,
      color: 'text-brand-purple',
      hoverBg: 'hover:bg-brand-tint-purple hover:text-brand-purple'
    },
    {
      name: 'Biometrics Profile',
      path: '/profile',
      icon: User,
      color: 'text-brand-black',
      hoverBg: 'hover:bg-gray-100 hover:text-brand-black'
    }
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-gray-50/30">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 p-6 sticky top-16 h-[calc(100vh-64px)] justify-between z-40">
        <div className="space-y-8">
          {/* User Profile Summary */}
          {userSession?.user && (
            <div className="flex items-center gap-3 p-3 bg-brand-tint-neutral border border-brand-black/5 rounded-2xl">
              {userSession.user.image ? (
                <img
                  src={userSession.user.image}
                  alt={userSession.user.name}
                  className="w-10 h-10 rounded-xl object-cover border border-brand-green/20"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-brand-tint-green border border-brand-green/10 flex items-center justify-center text-brand-green font-bold">
                  {userSession.user.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-brand-black truncate leading-tight">
                  {userSession.user.name}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand-green animate-pulse" />
                  <span className="text-[10px] uppercase font-black tracking-wider text-brand-green">
                    Goal: {profile.goal || 'Onboarding'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-brand-black text-white shadow-sm'
                      : `text-gray-500 ${item.hoverBg}`
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${active ? 'text-white' : item.color}`} />
                  {item.name}
                  {item.name.includes('AI') && (
                    <Sparkles className="h-3 w-3 text-brand-purple fill-brand-purple ml-auto animate-pulse" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info in sidebar */}
        <div className="space-y-4 pt-4 border-t border-gray-50">
          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
            <span className="flex items-center gap-1">
              {isDbConnected ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-brand-green" /> Cloud DB Live
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-red-400" /> Offline Cache
                </>
              )}
            </span>
            <span className="uppercase text-gray-300">v1.2</span>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gray-50 hover:bg-red-50 text-gray-500 hover:text-red-500 rounded-xl text-xs font-bold transition-all border border-transparent hover:border-red-100"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 py-2.5 px-4 flex justify-around items-center z-50 shadow-lg">
        {menuItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center gap-1 transition-all ${
                active ? 'text-brand-green' : 'text-gray-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[9px] font-black tracking-tight">{item.name.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>

      {/* Main Work Area */}
      <main className="flex-1 p-4 sm:p-8 md:p-10 mb-20 md:mb-0 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
