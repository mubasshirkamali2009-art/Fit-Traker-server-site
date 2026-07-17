'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { authClient } from '@/lib/auth-client';
import { Menu, X, Dumbbell, User, LogOut, TrendingUp, Compass, Calendar, Award } from 'lucide-react';

const Navbar: React.FC = () => {
  const { userSession, isLoading } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await authClient.signOut();
    router.push('/');
  };

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0 flex items-center gap-2">
              <div className="bg-brand-green p-2 rounded-lg text-white">
                <Dumbbell className="h-5 w-5" />
              </div>
              <span className="font-display font-extrabold text-xl tracking-tight text-brand-black">
                FitTrack <span className="text-brand-green">AI</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className={`text-sm font-semibold transition-colors duration-200 ${
                isActive('/') ? 'text-brand-green' : 'text-gray-600 hover:text-brand-green'
              }`}
            >
              Explore
            </Link>
            <Link
              href="/about"
              className={`text-sm font-semibold transition-colors duration-200 ${
                isActive('/about') ? 'text-brand-green' : 'text-gray-600 hover:text-brand-green'
              }`}
            >
              About
            </Link>
            <Link
              href="/contact"
              className={`text-sm font-semibold transition-colors duration-200 ${
                isActive('/contact') ? 'text-brand-green' : 'text-gray-600 hover:text-brand-green'
              }`}
            >
              Contact
            </Link>

            {!isLoading && (
              <>
                {userSession?.user ? (
                  <>
                    <div className="h-4 w-[1px] bg-gray-200" />
                    
                    <Link
                      href="/dashboard"
                      className={`text-sm font-semibold transition-colors duration-200 ${
                        isActive('/dashboard') ? 'text-brand-green' : 'text-gray-600 hover:text-brand-green'
                      }`}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/nutrition"
                      className={`text-sm font-semibold transition-colors duration-200 ${
                        isActive('/nutrition') ? 'text-brand-green' : 'text-gray-600 hover:text-brand-green'
                      }`}
                    >
                      Nutrition
                    </Link>
                    
                    {/* Routines Dropdown alternative as simple links or manage page */}
                    <Link
                      href="/routine/manage"
                      className={`text-sm font-semibold transition-colors duration-200 ${
                        pathname.startsWith('/routine') ? 'text-brand-green' : 'text-gray-600 hover:text-brand-green'
                      }`}
                    >
                      Routines
                    </Link>
                    <Link
                      href="/workout"
                      className={`text-sm font-semibold transition-colors duration-200 ${
                        isActive('/workout') ? 'text-brand-purple' : 'text-gray-600 hover:text-brand-purple'
                      }`}
                    >
                      AI Coach
                    </Link>

                    {/* Progress Menu */}
                    <div className="relative">
                      <button
                        onClick={() => setIsProgressOpen(!isProgressOpen)}
                        onBlur={() => setTimeout(() => setIsProgressOpen(false), 200)}
                        className={`text-sm font-semibold transition-colors duration-200 flex items-center gap-1 ${
                          pathname.startsWith('/progress') ? 'text-brand-green' : 'text-gray-600 hover:text-brand-green'
                        }`}
                      >
                        Progress
                      </button>
                      {isProgressOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-lg py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                          <Link
                            href="/progress/history"
                            className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-tint-green hover:text-brand-green font-semibold"
                          >
                            Weight & Calorie History
                          </Link>
                          <Link
                            href="/progress/photos"
                            className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-tint-purple hover:text-brand-purple font-semibold"
                          >
                            Progress Photos (AI)
                          </Link>
                        </div>
                      )}
                    </div>

                    <Link
                      href="/profile"
                      className={`text-sm font-semibold transition-colors duration-200 ${
                        isActive('/profile') ? 'text-brand-green' : 'text-gray-600 hover:text-brand-green'
                      }`}
                    >
                      Profile
                    </Link>

                    <div className="h-4 w-[1px] bg-gray-200" />

                    <div className="flex items-center gap-3">
                      <div className="bg-brand-tint-green border border-brand-green/20 text-brand-green py-1 px-3 rounded-full flex items-center gap-1.5 text-xs font-bold">
                        {userSession.user.image ? (
                          <img
                            src={userSession.user.image}
                            alt={userSession.user.name}
                            className="w-4.5 h-4.5 rounded-full object-cover border border-brand-green/20"
                          />
                        ) : (
                          <User className="h-3.5 w-3.5" />
                        )}
                        <span className="max-w-[80px] truncate">{userSession.user.name}</span>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="text-gray-600 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-full"
                        title="Logout"
                      >
                        <LogOut className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/login"
                      className="text-sm font-semibold text-brand-black hover:text-brand-green transition-colors px-4 py-2"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      className="text-sm font-semibold bg-brand-green text-white px-5 py-2.5 rounded-xl hover:bg-brand-green/90 transition-all shadow-sm hover:shadow-md active:scale-95"
                    >
                      Sign up
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-xl text-gray-400 hover:text-brand-black hover:bg-gray-100 transition-colors"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pt-2 pb-4 space-y-2 shadow-inner">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-semibold ${
              isActive('/') ? 'bg-brand-tint-green text-brand-green' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Compass className="h-5 w-5" /> Explore
          </Link>
          <Link
            href="/about"
            onClick={() => setIsOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-semibold ${
              isActive('/about') ? 'bg-brand-tint-green text-brand-green' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Award className="h-5 w-5" /> About
          </Link>
          <Link
            href="/contact"
            onClick={() => setIsOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-semibold ${
              isActive('/contact') ? 'bg-brand-tint-green text-brand-green' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Calendar className="h-5 w-5" /> Contact
          </Link>

          {userSession?.user ? (
            <>
              <div className="border-t border-gray-100 my-2 pt-2" />
              <Link
                href="/dashboard"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-semibold ${
                  isActive('/dashboard') ? 'bg-brand-tint-green text-brand-green' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <TrendingUp className="h-5 w-5" /> Dashboard
              </Link>
              <Link
                href="/nutrition"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-semibold ${
                  isActive('/nutrition') ? 'bg-brand-tint-green text-brand-green' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Nutrition
              </Link>
              <Link
                href="/routine/manage"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-semibold ${
                  pathname.startsWith('/routine') ? 'bg-brand-tint-green text-brand-green' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Dumbbell className="h-5 w-5" /> Routines
              </Link>
              <Link
                href="/progress/history"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-semibold ${
                  isActive('/progress/history') ? 'bg-brand-tint-green text-brand-green' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Weight History
              </Link>
              <Link
                href="/progress/photos"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-semibold ${
                  isActive('/progress/photos') ? 'bg-brand-tint-purple text-brand-purple' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Progress Photos (AI)
              </Link>
              <Link
                href="/profile"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-semibold ${
                  isActive('/profile') ? 'bg-brand-tint-green text-brand-green' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <User className="h-5 w-5" /> Profile
              </Link>

              <div className="border-t border-gray-100 my-2 pt-2" />
              <div className="px-3 py-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-500">Logged in as {userSession.user.name}</span>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-1.5 text-sm font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="w-full text-center py-2.5 text-base font-semibold text-brand-black hover:bg-gray-50 rounded-xl border border-gray-200 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="w-full text-center py-2.5 text-base font-semibold bg-brand-green text-white hover:bg-brand-green/90 rounded-xl transition-all"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
