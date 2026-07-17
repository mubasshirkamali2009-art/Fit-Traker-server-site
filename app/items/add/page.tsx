'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Plus, Trash2, Dumbbell, Play, ClipboardList } from 'lucide-react';

const AddItemPage = () => {
  const { userSession, isLoading, addExercise } = useApp();
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'strength' | 'yoga' | 'cardio' | 'hiit'>('strength');
  const [duration, setDuration] = useState<number | ''>('');
  const [calories, setCalories] = useState<number | ''>('');
  
  // Instructions list with initial empty line
  const [instructions, setInstructions] = useState<string[]>(['']);
  
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleAddInstruction = () => {
    setInstructions([...instructions, '']);
  };

  const handleInstructionChange = (index: number, value: string) => {
    const updated = [...instructions];
    updated[index] = value;
    setInstructions(updated);
  };

  const handleRemoveInstruction = (index: number) => {
    if (instructions.length > 1) {
      setInstructions(instructions.filter((_, idx) => idx !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !description || !duration || !calories) {
      setError('Please fill in all core exercise fields.');
      return;
    }

    const filteredInstructions = instructions.filter(step => step.trim() !== '');
    if (filteredInstructions.length === 0) {
      setError('Please provide at least one instruction step.');
      return;
    }

    setIsSubmitting(true);
    try {
      await addExercise({
        name,
        description,
        category,
        duration: Number(duration),
        calories: Number(calories),
        instructions: filteredInstructions,
        userId: userSession.user.id
      });
      router.push('/items/manage');
    } catch (err: any) {
      setError(err.message || 'Failed to save custom exercise');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      <div className="mb-8">
        <h1 className="font-display font-black text-3xl text-brand-black tracking-tight">
          Create Custom Exercise
        </h1>
        <p className="text-sm font-semibold text-gray-400 mt-1">Design a workout element to use inside your routines.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Form Details Column (2/3 width) */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          
          {error && <p className="text-xs font-semibold text-red-500">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                Exercise Title
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Incline Dumbbell Press"
                className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                Short Description
              </label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Target area, muscles used, posture cues..."
                className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all cursor-pointer"
              >
                <option value="strength">Strength</option>
                <option value="yoga">Yoga & Recovery</option>
                <option value="cardio">Cardio Focus</option>
                <option value="hiit">HIIT Routine</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                  Mins
                </label>
                <input
                  type="number"
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 10"
                  className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all"
                />
              </div>
              
              <div>
                <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                  Calories
                </label>
                <input
                  type="number"
                  required
                  value={calories}
                  onChange={(e) => setCalories(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 80"
                  className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all"
                />
              </div>
            </div>
          </div>

          {/* Instructions Step builder */}
          <div className="border-t border-gray-50 pt-6 space-y-4">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider">
                Step-by-Step Instructions
              </label>
              <button
                type="button"
                onClick={handleAddInstruction}
                className="text-[10px] font-black text-brand-green hover:underline uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Add Step
              </button>
            </div>

            <div className="space-y-3">
              {instructions.map((step, index) => (
                <div key={index} className="flex gap-3 items-center">
                  <span className="flex-shrink-0 w-6 h-6 text-xs font-black bg-brand-tint-neutral border border-gray-200 rounded-lg flex items-center justify-center text-gray-500">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    required
                    value={step}
                    onChange={(e) => handleInstructionChange(index, e.target.value)}
                    placeholder={`e.g. Lower the weights to chest height...`}
                    className="flex-1 px-4 py-2.5 bg-gray-50/30 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-xs font-semibold outline-none focus:border-brand-green transition-all"
                  />
                  {instructions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveInstruction(index)}
                      className="text-gray-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-50 pt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => router.push('/items/manage')}
              className="px-6 py-3 bg-gray-50 hover:bg-gray-100 text-gray-500 font-bold text-xs uppercase tracking-wider rounded-2xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-brand-green hover:bg-brand-green/90 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Creating...' : 'Create Exercise'}
            </button>
          </div>

        </form>

        {/* Right Info Tips Column (1/3 width) */}
        <div className="space-y-6">
          <div className="bg-brand-tint-neutral border border-gray-200/50 rounded-[2rem] p-6 shadow-sm space-y-4">
            <h3 className="font-display font-black text-lg text-brand-black flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-gray-500" /> Creation Advice
            </h3>
            
            <div className="space-y-3 text-xs font-semibold text-gray-500 leading-relaxed">
              <p>
                **Keep titles short**: Users will see titles on exercise cards and routine logs. Keep names clean (e.g. "Dumbbell Flys").
              </p>
              <p>
                **Set accurate targets**: Accurate duration and calories estimates will help you monitor your overall daily training performance metrics.
              </p>
              <p>
                **AI Voice Cues**: The step-by-step instructions you enter here are read out loud by the **AI Voice Coach** during live workouts! Write clear, helpful prompts for optimal audio coaching.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default AddItemPage;
