'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import DashboardLayout from '@/components/DashboardLayout';
import { Dumbbell, Plus, Trash2, Play, Sparkles, Clock, Flame } from 'lucide-react';

const ManageRoutinesPage = () => {
  const { userSession, isLoading, routines, deleteRoutine } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!userSession || !userSession.user)) {
      router.push('/login');
    }
  }, [userSession, isLoading, router]);

  if (isLoading || !userSession?.user) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-green"></div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-10">
        
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h1 className="font-display font-black text-3xl text-brand-black tracking-tight">
              Workout Routine Vault
            </h1>
            <p className="text-sm font-semibold text-gray-400 mt-1">Review saved routines, launch live training sessions, or configure new sets.</p>
          </div>
          <div>
            <Link
              href="/routine/create"
              className="inline-flex items-center gap-1.5 bg-brand-green text-white px-6 py-3 rounded-2xl text-xs font-black tracking-wider uppercase hover:bg-brand-green/90 transition-all shadow-sm"
            >
              <Plus className="h-4 w-4" /> Create Routine
            </Link>
          </div>
        </div>

        {routines.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-3xl border border-gray-100 max-w-lg mx-auto">
            <Dumbbell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="font-display font-black text-lg text-brand-black mb-1">Vault is empty</h3>
            <p className="text-xs font-semibold text-gray-500 mb-6">
              You don't have any saved routines. Use the architect to build a manual set or generate one with AI.
            </p>
            <Link
              href="/routine/create"
              className="inline-block bg-brand-black text-white hover:bg-brand-green px-6 py-3 rounded-xl text-xs font-bold transition-colors"
            >
              Design First Routine
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {routines.map((rt) => {
              const totalDuration = rt.exercises.reduce((sum, item) => sum + item.duration, 0);
              const totalCalories = rt.exercises.reduce((sum, item) => sum + item.calories, 0);
              const isUserCreated = rt.id.startsWith('rt-user-') || rt.id.startsWith('ex-') || rt.userId !== undefined;

              return (
                <div
                  key={rt.id}
                  className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 flex flex-col justify-between h-[280px] shadow-sm hover:shadow-md hover:border-gray-200/60 transition-all duration-300 relative overflow-hidden group"
                >
                  
                  {/* AI tag */}
                  {rt.isAiGenerated && (
                    <div className="absolute right-0 top-0 bg-brand-tint-purple text-brand-purple border-l border-b border-brand-purple/20 px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-bl-xl flex items-center gap-1">
                      <Sparkles className="h-3 w-3 fill-current" /> AI Generated
                    </div>
                  )}

                  <div>
                    <h3 className="font-display font-black text-xl text-brand-black group-hover:text-brand-green transition-colors mt-2">
                      {rt.name}
                    </h3>
                    <p className="text-xs text-gray-400 font-semibold line-clamp-2 mt-2 leading-relaxed">
                      {rt.description}
                    </p>

                    <div className="flex flex-wrap gap-4 mt-6">
                      <span className="flex items-center gap-1 text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
                        <Clock className="h-3.5 w-3.5 text-gray-400" /> {totalDuration} mins
                      </span>
                      <span className="flex items-center gap-1 text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
                        <Flame className="h-3.5 w-3.5 text-red-400" /> {totalCalories} kcal
                      </span>
                      <span className="flex items-center gap-1 text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
                        <Dumbbell className="h-3.5 w-3.5 text-brand-green" /> {rt.exercises.length} sets
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-gray-50 pt-6 mt-6">
                    {/* Delete custom routines only */}
                    {isUserCreated ? (
                      <button
                        onClick={() => deleteRoutine(rt.id)}
                        className="text-gray-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-xl transition-colors cursor-pointer animate-in fade-in"
                        title="Delete Routine"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    ) : (
                      <span className="text-[10px] text-gray-300 font-extrabold uppercase tracking-wider">FITTRACK PRESET</span>
                    )}

                    <Link
                      href={`/workout/live/${rt.id}`}
                      className="inline-flex items-center gap-1.5 bg-brand-black text-white hover:bg-brand-green px-5 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow-sm active:scale-95"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" /> Start Workout
                    </Link>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default ManageRoutinesPage;
