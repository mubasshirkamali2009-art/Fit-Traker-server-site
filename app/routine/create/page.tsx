'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp, Exercise } from '@/context/AppContext';
import { Sparkles, Plus, Trash2, ListChecks, Dumbbell, Clock } from 'lucide-react';

const CreateRoutinePage = () => {
  const { userSession, isLoading, exercises, addRoutine } = useApp();
  const router = useRouter();

  const [mode, setMode] = useState<'ai' | 'manual'>('ai');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]);
  
  // AI Generator specific fields
  const [aiGoal, setAiGoal] = useState<'muscle' | 'fat-loss' | 'recovery' | 'conditioning'>('muscle');
  const [aiFocus, setAiFocus] = useState<'full' | 'upper' | 'lower' | 'core'>('full');
  const [aiDuration, setAiDuration] = useState<number>(20);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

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

  // AI generation simulation
  const handleAiGenerate = () => {
    setError('');
    setIsGenerating(true);
    
    setTimeout(() => {
      // Logic to filter and match exercises based on AI Goal and Focus
      let matched: Exercise[] = [];

      if (aiGoal === 'recovery') {
        matched = exercises.filter(e => e.category === 'yoga');
      } else {
        // Filter based on focus / category rules
        const pool = exercises.filter(e => e.category !== 'yoga');
        // Shuffle pool
        matched = [...pool].sort(() => 0.5 - Math.random()).slice(0, 3);
      }

      if (matched.length === 0) {
        matched = [exercises[0]]; // fallback
      }

      setSelectedExercises(matched);
      
      const goalsMap = {
        'muscle': 'Hypertrophy Power Build',
        'fat-loss': 'Calorie Shredder',
        'recovery': 'Mindful Movement Flow',
        'conditioning': 'Endurance HIIT Conditioning'
      };

      const focusMap = {
        'full': 'Full Body',
        'upper': 'Upper Body Focus',
        'lower': 'Lower Body Focus',
        'core': 'Core Crusher'
      };

      setName(`AI ${goalsMap[aiGoal]} (${focusMap[aiFocus]})`);
      setDescription(`AI-generated ${aiDuration}-minute workout focusing on ${aiFocus} body parts for ${aiGoal} adaptation.`);
      setIsGenerating(false);
    }, 1500); // 1.5s simulated AI synthesis
  };

  // Manual Selection Helpers
  const handleToggleExercise = (ex: Exercise) => {
    const isSelected = selectedExercises.some(item => item.id === ex.id);
    if (isSelected) {
      setSelectedExercises(selectedExercises.filter(item => item.id !== ex.id));
    } else {
      setSelectedExercises([...selectedExercises, ex]);
    }
  };

  const handleSaveRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name) {
      setError('Please provide a routine name.');
      return;
    }
    if (selectedExercises.length === 0) {
      setError('Please add at least one exercise to your routine.');
      return;
    }

    try {
      await addRoutine({
        name,
        description,
        exercises: selectedExercises,
        isAiGenerated: mode === 'ai',
        userId: userSession.user.id
      });
      router.push('/routine/manage');
    } catch (err: any) {
      setError(err.message || 'Failed to save routine');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      <div>
        <h1 className="font-display font-black text-3xl text-brand-black tracking-tight">
          Routine Architect
        </h1>
        <p className="text-sm font-semibold text-gray-400 mt-1">Generate a routine with AI or manually assemble custom sets.</p>
      </div>

      {/* Mode selection buttons */}
      <div className="flex gap-4 border-b border-gray-100 pb-4">
        <button
          onClick={() => { setMode('ai'); setSelectedExercises([]); setName(''); setDescription(''); }}
          className={`pb-2.5 text-sm font-extrabold border-b-2 transition-all cursor-pointer ${
            mode === 'ai' ? 'border-brand-green text-brand-green' : 'border-transparent text-gray-500 hover:text-brand-black'
          }`}
        >
          AI Routine Generator
        </button>
        <button
          onClick={() => { setMode('manual'); setSelectedExercises([]); setName(''); setDescription(''); }}
          className={`pb-2.5 text-sm font-extrabold border-b-2 transition-all cursor-pointer ${
            mode === 'manual' ? 'border-brand-green text-brand-green' : 'border-transparent text-gray-500 hover:text-brand-black'
          }`}
        >
          Manual Routine Builder
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Form controls (2/3 width) */}
        <div className="lg:col-span-2 space-y-8">
          
          {error && <p className="text-xs font-semibold text-red-500">{error}</p>}

          {mode === 'ai' ? (
            /* AI Settings Panel */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
              <h3 className="font-display font-black text-lg text-brand-black flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-brand-green fill-brand-green/10" /> AI Coach Preferences
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Primary Goal
                  </label>
                  <select
                    value={aiGoal}
                    onChange={(e) => setAiGoal(e.target.value as any)}
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all cursor-pointer"
                  >
                    <option value="muscle">Gain Muscle (Hypertrophy)</option>
                    <option value="fat-loss">Fat Loss (Shred)</option>
                    <option value="recovery">Yoga & Recovery</option>
                    <option value="conditioning">Endurance (Conditioning)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Target Focus
                  </label>
                  <select
                    value={aiFocus}
                    onChange={(e) => setAiFocus(e.target.value as any)}
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all cursor-pointer"
                  >
                    <option value="full">Full Body</option>
                    <option value="upper">Upper Body (Chest/Arms)</option>
                    <option value="lower">Lower Body (Legs)</option>
                    <option value="core">Core Muscles</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Duration (Minutes)
                  </label>
                  <select
                    value={aiDuration}
                    onChange={(e) => setAiDuration(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all cursor-pointer"
                  >
                    <option value={10}>10 Mins</option>
                    <option value={20}>20 Mins</option>
                    <option value={30}>30 Mins</option>
                    <option value={45}>45 Mins</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAiGenerate}
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2 bg-brand-green text-white font-extrabold px-6 py-3 rounded-2xl text-xs uppercase tracking-wider hover:bg-brand-green/90 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isGenerating ? 'Synthesizing routine...' : 'Generate Workout Routine'} <Sparkles className="h-4 w-4" />
              </button>
            </div>
          ) : (
            /* Manual Selection Panel */
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
              <h3 className="font-display font-black text-lg text-brand-black flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-gray-500" /> Select exercises to add
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-2">
                {exercises.map((ex) => {
                  const isChecked = selectedExercises.some(item => item.id === ex.id);
                  return (
                    <div
                      key={ex.id}
                      onClick={() => handleToggleExercise(ex)}
                      className={`p-4 border rounded-2xl flex justify-between items-center cursor-pointer transition-all ${
                        isChecked 
                          ? 'border-brand-green bg-brand-tint-green' 
                          : 'border-gray-150 bg-gray-50/30 hover:bg-gray-50'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-brand-black">{ex.name}</div>
                        <div className="text-[10px] text-gray-400 capitalize font-medium">{ex.category} • {ex.duration} mins</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        readOnly
                        className="h-4.5 w-4.5 rounded border-gray-300 text-brand-green focus:ring-brand-green cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Routine Meta & Exercises Summary */}
          {selectedExercises.length > 0 && (
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
              <h3 className="font-display font-black text-lg text-brand-black border-b border-gray-50 pb-3">
                Routine Details
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Routine Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Wednesday Chest Shredder"
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief summary of intensity or target adapters..."
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all"
                  />
                </div>
              </div>

              {/* Set list review */}
              <div className="border-t border-gray-50 pt-6">
                <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-4">
                  Workout Set Order
                </label>
                <div className="space-y-3">
                  {selectedExercises.map((ex, index) => (
                    <div key={ex.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 text-xs font-black bg-brand-green text-white rounded-lg flex items-center justify-center">
                          {index + 1}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-brand-black">{ex.name}</div>
                          <div className="text-[10px] text-gray-400 font-semibold">{ex.category} • {ex.duration} Mins</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedExercises(selectedExercises.filter(item => item.id !== ex.id))}
                        className="text-gray-400 hover:text-red-500 p-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-50 pt-6 flex justify-end">
                <button
                  onClick={handleSaveRoutine}
                  className="px-8 py-3.5 bg-brand-black text-white hover:bg-brand-green text-xs font-black tracking-wider uppercase rounded-2xl transition-all active:scale-95 shadow-sm cursor-pointer"
                >
                  Save Workout Routine
                </button>
              </div>

            </div>
          )}

        </div>

        {/* Right Advice / Metrics Column (1/3 width) */}
        <div className="space-y-6">
          <div className="bg-brand-tint-purple border border-brand-purple/10 rounded-[2rem] p-6 shadow-sm space-y-4 text-brand-black">
            <h3 className="font-display font-black text-lg flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-brand-purple" /> Routine Metrics
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-gray-500">Total Exercises:</span>
                <span className="text-sm font-black">{selectedExercises.length} items</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-gray-500">Cumulative Duration:</span>
                <span className="text-sm font-black flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {selectedExercises.reduce((sum, item) => sum + item.duration, 0)} Mins
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-gray-500">Est. Calories Burn:</span>
                <span className="text-sm font-black text-brand-green">
                  {selectedExercises.reduce((sum, item) => sum + item.calories, 0)} kcal
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default CreateRoutinePage;
