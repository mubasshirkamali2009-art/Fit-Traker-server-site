'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import DashboardLayout from '@/components/DashboardLayout';
import { Flame, Plus, Trash2, Calendar, Coffee, Utensils, Sparkles, Scale, AlertCircle } from 'lucide-react';

const NutritionPage = () => {
  const { userSession, isLoading, foodLogs, profile, addFoodLog, deleteFoodLog } = useApp();
  const router = useRouter();

  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState<number | ''>('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // AI Calorie Estimator states
  const [isEstimating, setIsEstimating] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{
    calories: number;
    breakdown: string;
    macros: { carbs: number; protein: number; fat: number };
  } | null>(null);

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

  // Calculate today's logs
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogs = foodLogs.filter((f) => f.date === todayStr);
  const totalCaloriesToday = todayLogs.reduce((sum, f) => sum + f.calories, 0);
  const progressPercent = Math.min((totalCaloriesToday / (profile.calorieTarget || 2000)) * 100, 100);

  const handleEstimateCalories = async () => {
    if (!foodName) {
      setError('Please enter a meal or food description first.');
      return;
    }
    setError('');
    setIsEstimating(true);
    setAiAnalysis(null);

    try {
      const _session = await import('@/lib/auth-client').then(m => m.authClient.getSession()) as any;
      const _token = _session?.data?.session?.token || '';
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${_token}` },
        body: JSON.stringify({ action: 'estimate-calories', foodName }),
      });
      const data = await res.json();
      if (res.ok && data.calories !== undefined) {
        setCalories(data.calories);
        setAiAnalysis({
          calories: data.calories,
          breakdown: data.breakdown || 'Estimated by FitTrack AI.',
          macros: data.macros || { carbs: 0, protein: 0, fat: 0 },
        });
      } else {
        setError(data.error || 'Failed to estimate calories. Please input manually.');
      }
    } catch (err) {
      setError('Connection error. Please enter calories manually.');
    } finally {
      setIsEstimating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!foodName) {
      setError('Please enter a food or meal name.');
      return;
    }
    if (!calories || Number(calories) <= 0) {
      setError('Please enter a valid calorie amount.');
      return;
    }

    setIsSubmitting(true);
    try {
      await addFoodLog(foodName, Number(calories));
      setFoodName('');
      setCalories('');
      setAiAnalysis(null);
    } catch (err: any) {
      setError(err.message || 'Failed to add log');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCalorieStatusText = () => {
    const target = profile.calorieTarget || 2000;
    const remaining = target - totalCaloriesToday;
    if (remaining > 0) {
      return `${remaining} kcal remaining to hit your target`;
    } else if (remaining === 0) {
      return "Hit target exactly! Great job.";
    } else {
      return `${Math.abs(remaining)} kcal over target limit`;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-10">
        
        <div>
          <h1 className="font-display font-black text-3xl text-brand-black tracking-tight">
            Daily Nutrition Logger
          </h1>
          <p className="text-sm font-semibold text-gray-400 mt-1">Log meals, track active calories, and review fitness limits.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Side: Summary & Log Entry form */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Calorie Stats Card */}
            <div className="bg-brand-tint-green border border-brand-green/20 rounded-3xl p-6 shadow-sm relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 text-brand-green/5">
                <Flame className="h-32 w-32" />
              </div>

              <h3 className="font-display font-black text-lg text-brand-black mb-4 flex items-center gap-2">
                <Flame className="h-5 w-5 text-brand-green" /> Today's Calorie Total
              </h3>

              <div className="space-y-4">
                <div className="text-3xl font-black text-brand-black tracking-tight">
                  {totalCaloriesToday} <span className="text-xs font-bold text-gray-400">/ {profile.calorieTarget || 2000} kcal</span>
                </div>
                <div className="w-full bg-gray-200/50 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-brand-green h-full rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                </div>
                <p className="text-xs font-bold text-gray-500">
                  {getCalorieStatusText()}
                </p>
              </div>
            </div>

            {/* Add Food Entry Form */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-display font-black text-base text-brand-black flex items-center gap-2">
                <Plus className="h-4.5 w-4.5 text-brand-green" /> Log New Food Item
              </h3>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl flex items-start gap-2 text-xs font-semibold">
                  <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">
                      Meal / Food Name
                    </label>
                    <button
                      type="button"
                      onClick={handleEstimateCalories}
                      disabled={isEstimating || !foodName}
                      className="text-[10px] font-black text-brand-purple hover:underline uppercase tracking-wider flex items-center gap-1 cursor-pointer disabled:opacity-40"
                    >
                      <Sparkles className="h-3 w-3 animate-pulse" />
                      {isEstimating ? 'AI Estimating...' : 'AI Estimate'}
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    placeholder="e.g. Oatmeal with honey and a banana"
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200/80 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-1.5">
                    Calories (kcal)
                  </label>
                  <input
                    type="number"
                    required
                    value={calories}
                    onChange={(e) => setCalories(e.target.value ? Number(e.target.value) : '')}
                    placeholder="e.g. 350"
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200/80 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all"
                  />
                </div>

                {/* AI Breakdown Preview Card */}
                {aiAnalysis && (
                  <div className="p-4 bg-brand-tint-purple border border-brand-purple/10 rounded-2xl space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex items-center gap-1.5 text-[9px] font-extrabold text-brand-purple uppercase tracking-wider">
                      <Sparkles className="h-3.5 w-3.5 fill-brand-purple/20" /> AI Calorie Insight
                    </div>
                    <p className="text-[11px] font-semibold text-gray-600 leading-normal">
                      {aiAnalysis.breakdown}
                    </p>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-brand-purple/5">
                      <div className="text-center bg-white/70 py-1.5 rounded-xl border border-brand-purple/5">
                        <span className="block text-[8px] text-gray-400 font-extrabold uppercase">Protein</span>
                        <span className="text-xs font-black text-brand-black">{aiAnalysis.macros.protein}g</span>
                      </div>
                      <div className="text-center bg-white/70 py-1.5 rounded-xl border border-brand-purple/5">
                        <span className="block text-[8px] text-gray-400 font-extrabold uppercase">Carbs</span>
                        <span className="text-xs font-black text-brand-black">{aiAnalysis.macros.carbs}g</span>
                      </div>
                      <div className="text-center bg-white/70 py-1.5 rounded-xl border border-brand-purple/5">
                        <span className="block text-[8px] text-gray-400 font-extrabold uppercase">Fat</span>
                        <span className="text-xs font-black text-brand-black">{aiAnalysis.macros.fat}g</span>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || isEstimating}
                  className="w-full py-3 bg-brand-black text-white hover:bg-brand-green font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all active:scale-95 disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {isSubmitting ? 'Logging...' : 'Add Food Entry'}
                </button>
              </form>
            </div>

          </div>

          {/* Right Side: Logged Items List (2/3 width) */}
          <div className="lg:col-span-2 bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex justify-between items-center border-b border-gray-50 pb-4 mb-6">
              <h3 className="font-display font-black text-lg text-brand-black flex items-center gap-2">
                <Utensils className="h-5 w-5 text-gray-400" /> Today's Logged Meals
              </h3>
              <span className="text-xs font-bold text-gray-400 flex items-center gap-1">
                <Calendar className="h-4 w-4" /> {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>

            {todayLogs.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-100/50">
                <Coffee className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-gray-500">No meals logged yet today.</p>
                <p className="text-[10px] text-gray-400 mt-1">Use the food logging form to input details.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {todayLogs.map((log) => (
                  <div key={log.id} className="py-4 flex justify-between items-center group">
                    <div>
                      <h4 className="text-sm font-bold text-brand-black group-hover:text-brand-green transition-colors">
                        {log.name}
                      </h4>
                      <span className="text-[10px] text-gray-400 font-extrabold uppercase">
                        Logged meal entry
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-black text-brand-black">
                        {log.calories} kcal
                      </span>
                      <button
                        onClick={() => deleteFoodLog(log.id)}
                        className="text-gray-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="Delete Entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Calorie Goal Summary Tip */}
            <div className="mt-8 p-4 bg-brand-tint-neutral border border-gray-100 rounded-2xl flex items-center gap-3">
              <span className="text-xs text-gray-500 font-semibold leading-relaxed">
                💡 **Healthy eating tip**: Sticking closely to your calorie targets keeps your energy high. To change your daily target, update your goal status in the **[Profile settings](/profile)** page.
              </span>
            </div>

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default NutritionPage;
