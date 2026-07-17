'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Plus, Trash2, Dumbbell, Play, ClipboardList } from 'lucide-react';

const ManageItemsPage = () => {
  const { userSession, isLoading, exercises, deleteExercise } = useApp();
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

  // Filter exercises created by this user
  const userExercises = exercises.filter((ex) => ex.id.startsWith('ex-user-'));

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'strength':
      case 'hiit':
        return 'bg-brand-tint-green text-brand-green border-brand-green/20';
      case 'yoga':
        return 'bg-brand-tint-purple text-brand-purple border-brand-purple/20';
      default:
        return 'bg-brand-tint-neutral text-brand-black border-brand-black/10';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-display font-black text-3xl text-brand-black tracking-tight">
            Manage Custom Exercises
          </h1>
          <p className="text-sm font-semibold text-gray-400 mt-1">Review, delete or create your custom training exercises.</p>
        </div>
        <div>
          <Link
            href="/items/add"
            className="inline-flex items-center gap-1.5 bg-brand-green text-white px-6 py-3 rounded-2xl text-xs font-black tracking-wider uppercase hover:bg-brand-green/90 transition-all shadow-sm"
          >
            <Plus className="h-4 w-4" /> Create Exercise
          </Link>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
        {userExercises.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-2xl border border-gray-100/50 max-w-lg mx-auto">
            <Dumbbell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="font-display font-black text-lg text-brand-black mb-1">No custom exercises</h3>
            <p className="text-xs font-semibold text-gray-500 mb-6">
              You haven't created any custom exercises yet. Standard items can be viewed on the explorer.
            </p>
            <Link
              href="/items/add"
              className="inline-block bg-brand-black text-white hover:bg-brand-green px-6 py-3 rounded-xl text-xs font-bold transition-colors"
            >
              Add Your First Exercise
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left">
              <thead>
                <tr className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">
                  <th className="pb-4">Exercise Name</th>
                  <th className="pb-4">Category</th>
                  <th className="pb-4">Duration</th>
                  <th className="pb-4">Est. Burn</th>
                  <th className="pb-4">Steps</th>
                  <th className="pb-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm font-bold text-gray-700">
                {userExercises.map((ex) => (
                  <tr key={ex.id} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="py-4">
                      <div>
                        <div className="text-brand-black group-hover:text-brand-green transition-colors">{ex.name}</div>
                        <div className="text-[10px] text-gray-400 font-semibold max-w-[250px] truncate mt-0.5">{ex.description}</div>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] uppercase font-black tracking-widest border ${getCategoryColor(ex.category)}`}>
                        {ex.category}
                      </span>
                    </td>
                    <td className="py-4 font-black">{ex.duration} mins</td>
                    <td className="py-4 font-black text-brand-green">{ex.calories} kcal</td>
                    <td className="py-4">
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <ClipboardList className="h-3.5 w-3.5" /> {ex.instructions.length} steps
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/workouts/${ex.id}`}
                          className="bg-gray-50 text-gray-600 hover:bg-brand-tint-green hover:text-brand-green p-2.5 rounded-xl transition-colors"
                          title="Preview"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                        </Link>
                        <button
                          onClick={() => deleteExercise(ex.id)}
                          className="text-gray-400 hover:text-red-500 p-2.5 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                          title="Delete Exercise"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default ManageItemsPage;
