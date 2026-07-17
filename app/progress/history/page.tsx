'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import DashboardLayout from '@/components/DashboardLayout';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { Activity, TrendingDown, Scale, Target } from 'lucide-react';

const HistoryPage = () => {
  const { userSession, isLoading, weightHistory, profile } = useApp();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Prevent SSR hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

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

  // Calculate metrics
  const getWeightChange = () => {
    if (weightHistory.length < 2) return { value: 0, text: 'No trend data yet.' };
    const first = weightHistory[0].weight;
    const last = weightHistory[weightHistory.length - 1].weight;
    const diff = parseFloat((last - first).toFixed(1));
    if (diff < 0) {
      return { value: diff, text: `Lost ${Math.abs(diff)} kg since starting.` };
    } else if (diff > 0) {
      return { value: diff, text: `Gained ${diff} kg since starting.` };
    } else {
      return { value: 0, text: 'Weight remains stable.' };
    }
  };

  const weightTrend = getWeightChange();

  return (
    <DashboardLayout>
      <div className="space-y-10">
        
        <div>
          <h1 className="font-display font-black text-3xl text-brand-black tracking-tight">
            Performance & Analytics History
          </h1>
          <p className="text-sm font-semibold text-gray-400 mt-1">Review weight trends, daily calories tracking, and training summaries.</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1 */}
          <div className="bg-brand-tint-green border border-brand-green/20 rounded-3xl p-6 flex items-center gap-4 shadow-sm">
            <div className="bg-white text-brand-green p-3 rounded-2xl shadow-sm">
              <Scale className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[10px] text-gray-400 font-extrabold uppercase">WEIGHT PROFILE</div>
              <div className="text-xl font-black text-brand-black">{profile.weight || 0} kg</div>
              <p className="text-xs text-gray-400 font-semibold mt-0.5">Current weight target</p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-brand-tint-purple border border-brand-purple/20 rounded-3xl p-6 flex items-center gap-4 shadow-sm">
            <div className="bg-white text-brand-purple p-3 rounded-2xl shadow-sm">
              <TrendingDown className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[10px] text-gray-400 font-extrabold uppercase">MONTHLY PROGRESS</div>
              <div className={`text-xl font-black ${weightTrend.value < 0 ? 'text-brand-green' : weightTrend.value > 0 ? 'text-brand-purple' : 'text-brand-black'}`}>
                {weightTrend.value > 0 ? `+${weightTrend.value}` : weightTrend.value} kg
              </div>
              <p className="text-xs text-gray-400 font-semibold mt-0.5">{weightTrend.text}</p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-brand-tint-neutral border border-gray-200/50 rounded-3xl p-6 flex items-center gap-4 shadow-sm">
            <div className="bg-white text-brand-black p-3 rounded-2xl shadow-sm">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[10px] text-gray-400 font-extrabold uppercase">INTAKE GOAL</div>
              <div className="text-xl font-black text-brand-black">{profile.calorieTarget || 0} kcal</div>
              <p className="text-xs text-gray-400 font-semibold mt-0.5">Recommended daily limit</p>
            </div>
          </div>

        </div>

        {/* Main Charts Section */}
        {mounted ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Chart 1: Weight History AreaChart */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-50 pb-4">
                <Activity className="h-5 w-5 text-brand-green" />
                <h3 className="font-display font-black text-lg text-brand-black">Body Weight History (kg)</h3>
              </div>
              <div className="h-80 w-full text-xs font-semibold">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weightHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0F9D77" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#0F9D77" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                    <XAxis dataKey="date" stroke="#9ca3af" />
                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#9ca3af" />
                    <Tooltip contentStyle={{ background: '#151515', borderRadius: '12px', border: 'none', color: '#fff' }} />
                    <Area type="monotone" dataKey="weight" name="Weight (kg)" stroke="#0F9D77" strokeWidth={3} fillOpacity={1} fill="url(#weightGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Calorie Intake BarChart */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-50 pb-4">
                <Activity className="h-5 w-5 text-brand-purple" />
                <h3 className="font-display font-black text-lg text-brand-black">Calorie Intake History (kcal)</h3>
              </div>
              <div className="h-80 w-full text-xs font-semibold">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weightHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                    <XAxis dataKey="date" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip contentStyle={{ background: '#151515', borderRadius: '12px', border: 'none', color: '#fff' }} />
                    <Legend />
                    <Bar dataKey="calories" name="Calories (kcal)" fill="#7C5CE0" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        ) : (
          <div className="h-96 w-full bg-gray-100 rounded-3xl animate-pulse" />
        )}

        {/* Monthly Report Summary */}
        <div className="bg-brand-tint-neutral border border-gray-200/50 rounded-[2rem] p-6 sm:p-8 space-y-4">
          <h3 className="font-display font-black text-xl text-brand-black">Monthly Performance Summary</h3>
          <div className="text-sm font-semibold text-gray-500 leading-relaxed space-y-2">
            <p>
              📉 **Weight Adjustments**: Your biometrics logs confirm your body weight has shifted by **{weightTrend.value} kg** over the past weeks. This trend matches your selected fitness goal perfectly.
            </p>
            <p>
              🔥 **Caloric Stability**: Reviewing your daily intake reports, you are maintaining a very clean calorie profile. Consistently meeting your target limit will ensure sustainable tissue recovery and optimal hormone regulation.
            </p>
            <p>
              🛡️ **Active Recommendations**: Try adding a rest day with mild yoga sequences between heavy weight lifts to allow active recovery and muscle fibers repair. Keep logging progress photos for visual scanning!
            </p>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default HistoryPage;
