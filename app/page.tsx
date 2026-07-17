'use client';

import React, { useState, useEffect, useTransition } from 'react';
import Link from 'next/link';
import { useApp, Exercise } from '@/context/AppContext';
import { Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight, Play, Dumbbell, Brain, Sparkles } from 'lucide-react';

const Page = () => {
  const { exercises } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDuration, setSelectedDuration] = useState<string>('all'); // 'short' (<10), 'medium' (10-15), 'long' (>15)
  const [sortBy, setSortBy] = useState<string>('name'); // 'name', 'calories-desc', 'duration-asc'
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [isPending, startTransition] = useTransition();
  const [loadingSkeleton, setLoadingSkeleton] = useState(false);

  // Trigger loading skeleton simulation when filters change to mimic real API fetch
  useEffect(() => {
    setLoadingSkeleton(true);
    const timer = setTimeout(() => {
      setLoadingSkeleton(false);
    }, 450); // 450ms mock network latency
    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory, selectedDuration, sortBy, currentPage]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    startTransition(() => {
      setSearchTerm(e.target.value);
      setCurrentPage(1);
    });
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  // Filter & Sort Logic
  const filteredExercises = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          ex.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || ex.category === selectedCategory;
    
    let matchesDuration = true;
    if (selectedDuration === 'short') matchesDuration = ex.duration <= 5;
    if (selectedDuration === 'medium') matchesDuration = ex.duration > 5 && ex.duration <= 15;
    if (selectedDuration === 'long') matchesDuration = ex.duration > 15;

    return matchesSearch && matchesCategory && matchesDuration;
  });

  const sortedExercises = [...filteredExercises].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'calories-desc') return b.calories - a.calories;
    if (sortBy === 'duration-asc') return a.duration - b.duration;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedExercises.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedExercises = sortedExercises.slice(startIndex, startIndex + itemsPerPage);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'strength':
      case 'hiit':
        return {
          bg: 'bg-brand-green',
          text: 'text-white',
          tint: 'bg-brand-tint-green',
          accent: 'border-brand-green/20'
        };
      case 'yoga':
        return {
          bg: 'bg-brand-purple',
          text: 'text-white',
          tint: 'bg-brand-tint-purple',
          accent: 'border-brand-purple/20'
        };
      default:
        return {
          bg: 'bg-brand-black',
          text: 'text-white',
          tint: 'bg-brand-tint-neutral',
          accent: 'border-brand-black/10'
        };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Premium Fitness App Hero Banner */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="text-brand-green text-xs font-extrabold uppercase tracking-widest bg-brand-tint-green border border-brand-green/20 px-3.5 py-1.5 rounded-full inline-block mb-4">
          Unleash Your Limits
        </span>
        <h1 className="font-display font-black text-4xl sm:text-6xl text-brand-black leading-tight tracking-tight mb-6">
          Move with Purpose.<br />
          <span className="text-brand-green">Train with Intelligence.</span>
        </h1>
        <p className="text-gray-500 font-semibold text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
          Discover professional workouts, build custom routines, track daily progress, and hear voice cues from your personal AI Coach.
        </p>
      </div>

      {/* AI Features Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div className="bg-brand-tint-purple border border-brand-purple/15 rounded-[2rem] p-8 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 text-brand-purple/5 group-hover:scale-105 transition-transform duration-500">
            <Sparkles className="h-40 w-40" />
          </div>
          <span className="text-[9px] uppercase font-black tracking-widest bg-brand-purple/10 px-3 py-1.5 rounded-full text-brand-purple border border-brand-purple/20">
            Active Calorie Placer
          </span>
          <h3 className="font-display font-black text-2xl text-brand-black mt-4 mb-2">
            AI Calorie Estimator
          </h3>
          <p className="text-xs font-semibold text-gray-500 leading-relaxed">
            Type what you ate in natural language (e.g. "three scrambled eggs, toast, and orange juice"). Our AI nutritionist automatically estimates calories, lists ingredients, and breaks down protein/carb/fat content instantly!
          </p>
          <div className="mt-6">
            <Link href="/nutrition" className="text-xs font-black text-brand-purple hover:underline">
              Log foods with AI →
            </Link>
          </div>
        </div>

        <div className="bg-brand-tint-green border border-brand-green/15 rounded-[2rem] p-8 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 text-brand-green/5 group-hover:scale-105 transition-transform duration-500">
            <Brain className="h-40 w-40" />
          </div>
          <span className="text-[9px] uppercase font-black tracking-widest bg-brand-green/10 px-3 py-1.5 rounded-full text-brand-green border border-brand-green/20">
            Agentic AI Coaching
          </span>
          <h3 className="font-display font-black text-2xl text-brand-black mt-4 mb-2">
            Pure AI Workout Coach
          </h3>
          <p className="text-xs font-semibold text-gray-500 leading-relaxed">
            Talk directly to our smart workout chatbot. It remembers your biometrics, advises on exercises, tracks conversation memory in MongoDB, and can create/save workout routines directly to your vault on your behalf!
          </p>
          <div className="mt-6">
            <Link href="/workout" className="text-xs font-black text-brand-green hover:underline">
              Consult your Coach →
            </Link>
          </div>
        </div>
      </div>

      {/* Control Panel: Search & Filters */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow duration-300 mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search exercises..."
              onChange={handleSearchChange}
              className="w-full pl-12 pr-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200/80 rounded-2xl text-sm font-semibold placeholder-gray-400 outline-none focus:border-brand-green transition-all"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 lg:justify-center">
            {['all', 'strength', 'yoga', 'cardio', 'hiit'].map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold capitalize transition-all duration-200 cursor-pointer ${
                  selectedCategory === cat
                    ? cat === 'yoga' ? 'bg-brand-purple text-white' : cat === 'all' || cat === 'strength' || cat === 'hiit' ? 'bg-brand-green text-white' : 'bg-brand-black text-white'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-brand-black'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort & Duration Filters */}
          <div className="flex gap-4">
            {/* Duration */}
            <div className="flex-1 relative flex items-center bg-gray-50 rounded-2xl border border-gray-100 px-3 py-1">
              <SlidersHorizontal className="h-4 w-4 text-gray-400 mr-2" />
              <select
                value={selectedDuration}
                onChange={(e) => { setSelectedDuration(e.target.value); setCurrentPage(1); }}
                className="w-full bg-transparent text-xs font-extrabold py-2 text-gray-700 outline-none cursor-pointer"
              >
                <option value="all">Any Duration</option>
                <option value="short">≤ 5 mins</option>
                <option value="medium">5 - 15 mins</option>
                <option value="long">&gt; 15 mins</option>
              </select>
            </div>

            {/* Sort */}
            <div className="flex-1 relative flex items-center bg-gray-50 rounded-2xl border border-gray-100 px-3 py-1">
              <ArrowUpDown className="h-4 w-4 text-gray-400 mr-2" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-transparent text-xs font-extrabold py-2 text-gray-700 outline-none cursor-pointer"
              >
                <option value="name">Sort: A - Z</option>
                <option value="calories-desc">Calories: High - Low</option>
                <option value="duration-asc">Duration: Short - Long</option>
              </select>
            </div>
          </div>

        </div>
      </div>

      {/* Exercises Section */}
      <div>
        {loadingSkeleton ? (
          // Skeleton Loader Grid
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="border border-gray-100 rounded-3xl p-6 space-y-4 animate-pulse">
                <div className="h-6 w-1/3 bg-gray-200 rounded-xl" />
                <div className="h-8 w-3/4 bg-gray-200 rounded-xl" />
                <div className="h-16 w-full bg-gray-200 rounded-2xl" />
                <div className="flex gap-4 pt-4 border-t border-gray-100">
                  <div className="h-8 w-1/3 bg-gray-200 rounded-xl" />
                  <div className="h-8 w-1/3 bg-gray-200 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : sortedExercises.length === 0 ? (
          // Empty State
          <div className="text-center py-20 bg-gray-50 rounded-3xl border border-gray-100">
            <h3 className="font-display font-bold text-xl text-brand-black mb-2">No exercises found</h3>
            <p className="text-gray-400 font-semibold text-sm">Try modifying your search queries or category filters.</p>
          </div>
        ) : (
          // Exercises Grid
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {paginatedExercises.map((ex, index) => {
                const styling = getCategoryColor(ex.category);
                
                // Bold color concentrated on cards
                // Rhythmical styling: alternating between Green, Purple, and Black themes
                const isPurpleCard = ex.category === 'yoga';
                const isBlackCard = (index + 1) % 3 === 0 && ex.category !== 'yoga';
                const cardTheme = isPurpleCard 
                  ? 'bg-brand-purple text-white shadow-brand-purple/20' 
                  : isBlackCard 
                    ? 'bg-brand-black text-white shadow-brand-black/20' 
                    : 'bg-brand-green text-white shadow-brand-green/20';

                return (
                  <div
                    key={ex.id}
                    className={`rounded-3xl p-7 flex flex-col justify-between h-[300px] shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer relative group overflow-hidden ${cardTheme}`}
                  >
                    {/* Visual pattern overlay for premium dynamic feel */}
                    <div className="absolute right-0 bottom-0 opacity-10 translate-x-6 translate-y-6 group-hover:scale-110 transition-transform duration-500">
                      <Dumbbell className="h-44 w-44" />
                    </div>

                    <div>
                      {/* Top Badges */}
                      <div className="flex justify-between items-start z-10 relative">
                        <span className="text-[10px] uppercase font-black tracking-widest bg-white/20 px-3 py-1 rounded-full text-white backdrop-blur-sm">
                          {ex.category}
                        </span>
                        <span className="text-xs font-bold text-white/90">
                          {ex.duration} mins
                        </span>
                      </div>

                      {/* Title & Desc */}
                      <div className="mt-8 z-10 relative">
                        <h3 className="font-display font-black text-2xl tracking-tight leading-snug group-hover:text-white/95">
                          {ex.name}
                        </h3>
                        <p className="text-xs text-white/80 font-semibold line-clamp-2 mt-2 leading-relaxed">
                          {ex.description}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="flex justify-between items-center mt-auto pt-6 border-t border-white/10 z-10 relative">
                      <span className="text-sm font-extrabold text-white">
                        {ex.calories} Calories
                      </span>
                      <Link
                        href={`/workouts/${ex.id}`}
                        className="bg-white text-brand-black p-2.5 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md group-hover:bg-white"
                      >
                        <Play className="h-4 w-4 fill-brand-black text-brand-black" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-16">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="p-3 bg-white border border-gray-200 hover:border-brand-green/30 disabled:opacity-40 disabled:hover:border-gray-200 rounded-2xl hover:text-brand-green transition-all"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                
                <span className="text-sm font-extrabold text-gray-500">
                  Page <span className="text-brand-black">{currentPage}</span> of {totalPages}
                </span>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="p-3 bg-white border border-gray-200 hover:border-brand-green/30 disabled:opacity-40 disabled:hover:border-gray-200 rounded-2xl hover:text-brand-green transition-all"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

    </div>
  );
};

export default Page;
