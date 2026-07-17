'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import DashboardLayout from '@/components/DashboardLayout';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { 
  Flame, 
  Scale, 
  Activity, 
  Brain, 
  Plus, 
  Compass, 
  Dumbbell, 
  Upload, 
  Sparkles,
  Info,
  ChevronRight,
  TrendingUp,
  Heart
} from 'lucide-react';

const DashboardPage = () => {
  const {
    userSession,
    isLoading,
    foodLogs,
    profile,
    weightHistory,
    calculateBmi,
    isDbConnected,
    updateProfile
  } = useApp();
  
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Onboarding form state
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [goal, setGoal] = useState<'bulk' | 'cut' | 'maintain'>('maintain');
  const [activityLevel, setActivityLevel] = useState<'low' | 'moderate' | 'high'>('moderate');
  const [calorieTarget, setCalorieTarget] = useState(2000);

  // Prevent SSR hydration mismatch for Recharts
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isLoading && (!userSession || !userSession.user)) {
      router.push('/login');
    }
  }, [userSession, isLoading, router]);

  // Live calorie target calculation during onboarding
  useEffect(() => {
    if (height && weight && age) {
      const h = Number(height);
      const w = Number(weight);
      const a = Number(age);
      // Mifflin-St Jeor Equation
      const bmr = 10 * w + 6.25 * h - 5 * a + 5;
      let multiplier = 1.2;
      if (activityLevel === 'moderate') multiplier = 1.4;
      if (activityLevel === 'high') multiplier = 1.6;

      const maintenance = Math.round(bmr * multiplier);
      let target = maintenance;
      if (goal === 'cut') target = maintenance - 400;
      if (goal === 'bulk') target = maintenance + 400;

      setCalorieTarget(target);
    }
  }, [height, weight, age, goal, activityLevel]);

  if (isLoading || !userSession?.user) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-green"></div>
      </div>
    );
  }

  const handleOnboardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!height || !weight || !age) return;

    await updateProfile({
      height: Number(height),
      weight: Number(weight),
      age: Number(age),
      goal,
      activityLevel,
      calorieTarget,
      isOnboarded: true
    });
  };

  // Check if profile onboarding is complete
  const showOnboarding = !profile.isOnboarded || !profile.height || profile.height === 0;

  if (showOnboarding) {
    return (
      <DashboardLayout>
        <div className="max-w-xl mx-auto py-6">
          <div className="bg-white border border-gray-100 rounded-[2.5rem] p-8 sm:p-10 shadow-xl space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-tint-purple rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-brand-tint-green rounded-full blur-3xl -z-10" />

            <div className="text-center space-y-3">
              <span className="text-brand-purple text-[10px] font-black uppercase tracking-widest bg-brand-tint-purple border border-brand-purple/20 px-3 py-1.5 rounded-full inline-block">
                ✨ Personalize Your Experience
              </span>
              <h2 className="font-display font-black text-3xl text-brand-black tracking-tight">
                Welcome to FitTrack AI!
              </h2>
              <p className="text-xs font-semibold text-gray-500 max-w-sm mx-auto leading-relaxed">
                Please enter your biometric details. We use these to calculate targets, analyze meals, and tailor your AI Coach dynamically without any hardcoding.
              </p>
            </div>

            <form onSubmit={handleOnboardSubmit} className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 175"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 70"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Age (years)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 25"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Goal
                  </label>
                  <select
                    value={goal}
                    onChange={(e) => setGoal(e.target.value as any)}
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all cursor-pointer"
                  >
                    <option value="cut">Fat Loss (Cut)</option>
                    <option value="bulk">Muscle Gain (Bulk)</option>
                    <option value="maintain">Performance (Maintain)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Activity Level
                  </label>
                  <select
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value as any)}
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all cursor-pointer"
                  >
                    <option value="low">Sedentary (desk job)</option>
                    <option value="moderate">Active (gym 3-4x/week)</option>
                    <option value="high">Athletic (daily workout)</option>
                  </select>
                </div>
              </div>

              {height && weight && age && (
                <div className="p-4 bg-brand-tint-green border border-brand-green/20 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <Info className="h-4.5 w-4.5 text-brand-green flex-shrink-0 mt-0.5" />
                  <div className="text-xs font-semibold text-gray-600">
                    <p className="font-extrabold text-brand-green uppercase tracking-wide text-[10px] mb-1">
                      AI Scientific Recommendation
                    </p>
                    Based on your details, your daily maintenance is estimated around{' '}
                    <span className="font-black text-brand-black">{Math.round(calorieTarget + (goal === 'cut' ? 400 : goal === 'bulk' ? -400 : 0))} kcal</span>. 
                    We set a custom daily target of <span className="font-black text-brand-black">{calorieTarget} kcal</span> to achieve your goal.
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 bg-brand-black text-white hover:bg-brand-green font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-brand-green/10"
              >
                Assemble Profile Metrics <ChevronRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Calculate today's calories
  const todayStr = new Date().toISOString().split('T')[0];
  const todayFoods = foodLogs.filter(f => f.date === todayStr);
  const totalCaloriesToday = todayFoods.reduce((sum, f) => sum + f.calories, 0);
  const caloriePercent = Math.min((totalCaloriesToday / profile.calorieTarget) * 100, 100);

  const bmiDetails = calculateBmi();

  const getAiInsight = () => {
    if (profile.goal === 'cut') {
      return `Based on your goal to CUT and your BMI of ${bmiDetails.bmi} (${bmiDetails.category}), you are currently in a controlled caloric deficit. Keep your protein intake high to spare lean muscle mass. You have consumed ${totalCaloriesToday} kcal today—leaving you with ${Math.max(0, profile.calorieTarget - totalCaloriesToday)} kcal remaining. Try scheduling a cardio or HIIT session today to boost thermogenesis!`;
    } else if (profile.goal === 'bulk') {
      return `To support your BULKING phase with a current BMI of ${bmiDetails.bmi} (${bmiDetails.category}), we recommend maintaining a clean caloric surplus. Focus on heavy compound lifts (squats, bench press) to drive hypertrophy. You've logged ${totalCaloriesToday} kcal today. Ensure you reach your target of ${profile.calorieTarget} kcal to power muscle recovery.`;
    } else {
      return `Your BMI is ${bmiDetails.bmi} (${bmiDetails.category}) and your goal is MAINTENANCE. Consuming ${totalCaloriesToday} kcal today keeps you steady. Balance resistance training with active recovery sessions like flow yoga. Aim to keep daily intake close to ${profile.calorieTarget} kcal to maintain current physical performance.`;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-10">
        
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="font-display font-black text-3xl sm:text-4xl text-brand-black tracking-tight">
              Hey, <span className="text-brand-green">{userSession.user.name}</span> 👋
            </h1>
            <p className="text-sm font-semibold text-gray-400 mt-1">Here is your daily fitness and biometric overview.</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/nutrition"
              className="flex items-center gap-1.5 bg-brand-green text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-brand-green/90 transition-all shadow-sm shadow-brand-green/10"
            >
              <Plus className="h-4 w-4" /> Log Meal
            </Link>
            <Link
              href="/workout"
              className="flex items-center gap-1.5 bg-brand-black text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-brand-green transition-all shadow-sm"
            >
              <Brain className="h-4 w-4" /> Consult AI Coach
            </Link>
          </div>
        </div>

        {/* Top Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1: Calorie Tracker */}
          <div className="bg-brand-tint-green border border-brand-green/15 rounded-[2rem] p-7 flex flex-col justify-between h-[250px] shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
            <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 text-brand-green/5 group-hover:scale-105 transition-transform duration-500">
              <Flame className="h-40 w-40" />
            </div>

            <div className="flex justify-between items-start z-10 relative">
              <span className="text-[9px] uppercase font-black tracking-widest bg-brand-green/10 px-3 py-1.5 rounded-full text-brand-green border border-brand-green/20">
                Calorie Intake
              </span>
              <Flame className="h-5 w-5 text-brand-green" />
            </div>

            <div className="my-6 z-10 relative">
              <div className="text-4xl font-black text-brand-black tracking-tight">
                {totalCaloriesToday} <span className="text-xs font-bold text-gray-400">/ {profile.calorieTarget} kcal</span>
              </div>
              <div className="w-full bg-gray-200/50 rounded-full h-2 mt-4 overflow-hidden">
                <div className="bg-brand-green h-full rounded-full transition-all duration-500" style={{ width: `${caloriePercent}%` }} />
              </div>
            </div>

            <Link href="/nutrition" className="text-xs font-black text-brand-green hover:underline flex items-center gap-1 mt-auto z-10 relative">
              Log food items →
            </Link>
          </div>

          {/* Card 2: BMI Card */}
          <div className="bg-brand-tint-purple border border-brand-purple/15 rounded-[2rem] p-7 flex flex-col justify-between h-[250px] shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
            <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 text-brand-purple/5 group-hover:scale-105 transition-transform duration-500">
              <Scale className="h-40 w-40" />
            </div>

            <div className="flex justify-between items-start z-10 relative">
              <span className="text-[9px] uppercase font-black tracking-widest bg-brand-purple/10 px-3 py-1.5 rounded-full text-brand-purple border border-brand-purple/20">
                Biometrics (BMI)
              </span>
              <Scale className="h-5 w-5 text-brand-purple" />
            </div>

            <div className="my-6 z-10 relative">
              <div className="text-4xl font-black text-brand-black tracking-tight">
                {bmiDetails.bmi} <span className={`text-xs font-black ml-1.5 uppercase px-2 py-0.5 rounded-md bg-white border border-brand-purple/10 ${bmiDetails.color}`}>{bmiDetails.category}</span>
              </div>
              <p className="text-[11px] font-semibold text-gray-500 leading-relaxed mt-2.5">
                Weight: {profile.weight} kg | Height: {profile.height} cm
              </p>
            </div>

            <Link href="/profile" className="text-xs font-black text-brand-purple hover:underline flex items-center gap-1 mt-auto z-10 relative">
              Edit profile metrics →
            </Link>
          </div>

          {/* Card 3: Weight History mini-chart */}
          <div className="bg-white border border-gray-150 rounded-[2rem] p-7 flex flex-col justify-between h-[250px] shadow-sm group hover:shadow-md transition-all duration-300">
            <div className="flex justify-between items-start">
              <span className="text-[9px] uppercase font-black tracking-widest bg-brand-black/5 px-3 py-1.5 rounded-full text-brand-black border border-brand-black/10">
                Weight Trend
              </span>
              <Activity className="h-5 w-5 text-brand-black" />
            </div>

            <div className="h-[100px] w-full mt-4 flex items-center justify-center">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightHistory.slice(-5)}>
                    <XAxis dataKey="date" hide />
                    <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                    <Tooltip
                      contentStyle={{ background: '#151515', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '10px' }}
                      labelStyle={{ display: 'none' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="weight"
                      stroke="#151515"
                      strokeWidth={3}
                      dot={{ stroke: '#151515', strokeWidth: 2, r: 3, fill: '#fff' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-gray-100 rounded-2xl animate-pulse" />
              )}
            </div>

            <Link href="/progress/history" className="text-xs font-black text-brand-black hover:underline flex items-center gap-1 mt-auto">
              View weight history →
            </Link>
          </div>

        </div>

        {/* AI Insights & Quick Links */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* AI Insight Snapshot Box */}
          <div className="lg:col-span-2 bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-tint-green rounded-full blur-2xl -z-10" />
            <h3 className="font-display font-black text-xl text-brand-black flex items-center gap-2">
              <Brain className="h-5 w-5 text-brand-purple" /> FitTrack AI Coach Insights
            </h3>
            <p className="text-xs font-semibold text-gray-500 leading-relaxed bg-brand-tint-green/60 p-5 rounded-2xl border border-brand-green/10">
              "{getAiInsight()}"
            </p>
          </div>

          {/* Quick Links Column */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
            <h3 className="font-display font-black text-lg text-brand-black">Quick Tools</h3>
            <div className="grid grid-cols-1 gap-3">
              <Link
                href="/"
                className="flex items-center gap-3 p-3 hover:bg-brand-tint-green hover:text-brand-green border border-gray-50 rounded-2xl font-bold text-xs text-gray-600 transition-colors"
              >
                <div className="bg-gray-100 p-2 rounded-xl text-gray-500"><Compass className="h-4 w-4" /></div>
                Browse Exercises
              </Link>
              <Link
                href="/progress/photos"
                className="flex items-center gap-3 p-3 hover:bg-brand-tint-purple hover:text-brand-purple border border-gray-50 rounded-2xl font-bold text-xs text-gray-600 transition-colors"
              >
                <div className="bg-gray-100 p-2 rounded-xl text-gray-500"><Upload className="h-4 w-4" /></div>
                Upload Progress Photo
              </Link>
              <Link
                href="/workout"
                className="flex items-center gap-3 p-3 hover:bg-brand-tint-purple hover:text-brand-purple border border-gray-50 rounded-2xl font-bold text-xs text-gray-600 transition-colors"
              >
                <div className="bg-gray-100 p-2 rounded-xl text-gray-500"><Brain className="h-4 w-4 animate-pulse" /></div>
                Consult AI Workout Coach
              </Link>
            </div>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
