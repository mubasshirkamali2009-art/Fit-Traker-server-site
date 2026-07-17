'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ChevronLeft, Clock, Flame, Award, Lightbulb, Play } from 'lucide-react';

const WorkoutDetailPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const { exercises, userSession } = useApp();

  const exercise = exercises.find((e) => e.id === id);

  if (!exercise) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="font-display font-black text-3xl text-brand-black mb-4">Exercise Not Found</h2>
        <p className="text-gray-500 font-semibold mb-6">The exercise you are looking for does not exist or has been removed.</p>
        <button
          onClick={() => router.push('/')}
          className="bg-brand-green text-white font-bold px-6 py-3 rounded-2xl hover:bg-brand-green/90 transition-all cursor-pointer"
        >
          Return to Explore
        </button>
      </div>
    );
  }

  const getCategoryTheme = (category: string) => {
    switch (category) {
      case 'strength':
      case 'hiit':
        return {
          bg: 'bg-brand-green',
          tint: 'bg-brand-tint-green',
          border: 'border-brand-green/20',
          text: 'text-brand-green'
        };
      case 'yoga':
        return {
          bg: 'bg-brand-purple',
          tint: 'bg-brand-tint-purple',
          border: 'border-brand-purple/20',
          text: 'text-brand-purple'
        };
      default:
        return {
          bg: 'bg-brand-black',
          tint: 'bg-brand-tint-neutral',
          border: 'border-brand-black/15',
          text: 'text-brand-black'
        };
    }
  };

  const theme = getCategoryTheme(exercise.category);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-brand-black transition-colors mb-8 cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" /> Back to Explore
      </button>

      {/* Main Grid Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Heading and Description (2/3 width) */}
        <div className="md:col-span-2 space-y-6">
          
          <div className="space-y-3">
            <span className={`text-[10px] font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full border ${theme.border} ${theme.tint} ${theme.text}`}>
              {exercise.category}
            </span>
            <h1 className="font-display font-black text-4xl sm:text-5xl text-brand-black leading-tight tracking-tight pt-2">
              {exercise.name}
            </h1>
          </div>

          <p className="text-gray-500 font-semibold text-base sm:text-lg leading-relaxed">
            {exercise.description}
          </p>

          {/* Instructions Box */}
          <div className="bg-brand-tint-neutral border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-6">
            <h3 className="font-display font-black text-xl text-brand-black flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" /> Guided Instructions
            </h3>
            <ol className="space-y-4">
              {exercise.instructions.map((step, idx) => (
                <li key={idx} className="flex gap-4 items-start">
                  <span className={`flex-shrink-0 w-7 h-7 font-black text-sm flex items-center justify-center rounded-lg text-white ${theme.bg}`}>
                    {idx + 1}
                  </span>
                  <p className="text-sm font-semibold text-gray-700 pt-0.5 leading-relaxed">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </div>

        </div>

        {/* Right Column: Meta Info Card (1/3 width) */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <h3 className="font-display font-black text-lg text-brand-black mb-6 border-b border-gray-50 pb-3">
              Workout Metrics
            </h3>
            
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="bg-brand-tint-green p-3 rounded-2xl text-brand-green">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-bold">DURATION</div>
                  <div className="text-sm font-black text-brand-black">{exercise.duration} Minutes</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="bg-red-50 p-3 rounded-2xl text-red-500">
                  <Flame className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-bold">EST. BURN</div>
                  <div className="text-sm font-black text-brand-black">{exercise.calories} Calories</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="bg-brand-tint-purple p-3 rounded-2xl text-brand-purple">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-bold">INTENSITY LEVEL</div>
                  <div className="text-sm font-black text-brand-black capitalize">
                    {exercise.duration > 15 ? 'Pro' : exercise.duration > 8 ? 'Intermediate' : 'Beginner'}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action */}
            <div className="mt-8 border-t border-gray-50 pt-6">
              {userSession?.user ? (
                <Link
                  href="/routine/create"
                  className="w-full flex items-center justify-center gap-2 py-3 bg-brand-black text-white hover:bg-brand-green rounded-2xl text-xs font-black tracking-wider uppercase transition-all shadow-sm active:scale-95"
                >
                  <Play className="h-4 w-4 fill-current" /> Build Routine
                </Link>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-gray-400 font-semibold leading-relaxed text-center">
                    Sign in to track workouts, build schedules, and run live sessions.
                  </p>
                  <Link
                    href="/login"
                    className="w-full text-center block py-3 bg-brand-green text-white hover:bg-brand-green/90 rounded-2xl text-xs font-black tracking-wider uppercase transition-all shadow-sm"
                  >
                    Log In to Sync
                  </Link>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default WorkoutDetailPage;
