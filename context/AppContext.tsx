'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authClient } from '@/lib/auth-client';
import { apiGet, apiPost, apiDelete } from '@/lib/api';

export interface Exercise {
  id: string;
  name: string;
  description: string;
  category: 'strength' | 'yoga' | 'cardio' | 'hiit';
  duration: number; // in minutes
  calories: number;
  instructions: string[];
  userId?: string; // present if user-created
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  exercises: Exercise[];
  isAiGenerated: boolean;
  userId?: string;
}

export interface FoodLog {
  id: string;
  name: string;
  calories: number;
  date: string; // YYYY-MM-DD
}

export interface ProgressPhoto {
  id: string;
  date: string;
  photoUrl: string; // base64 or URL
  aiNote: string;
}

export interface WeightLog {
  date: string; // YYYY-MM-DD
  weight: number;
  calories: number;
}

export interface UserProfile {
  height: number; // cm
  weight: number; // kg
  age: number;
  goal: 'bulk' | 'cut' | 'maintain';
  activityLevel: 'low' | 'moderate' | 'high';
  calorieTarget: number;
  isOnboarded?: boolean;
}

interface AppContextType {
  exercises: Exercise[];
  routines: Routine[];
  foodLogs: FoodLog[];
  progressPhotos: ProgressPhoto[];
  weightHistory: WeightLog[];
  profile: UserProfile;
  isLoading: boolean;
  isDbConnected: boolean;
  userSession: any;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  addFoodLog: (name: string, calories: number) => Promise<void>;
  deleteFoodLog: (id: string) => Promise<void>;
  addExercise: (exercise: Omit<Exercise, 'id'>) => Promise<void>;
  deleteExercise: (id: string) => Promise<void>;
  addRoutine: (routine: Omit<Routine, 'id'>) => Promise<void>;
  deleteRoutine: (id: string) => Promise<void>;
  uploadProgressPhoto: (photoUrl: string, aiNote: string) => Promise<void>;
  deleteProgressPhoto: (id: string) => Promise<void>;
  calculateBmi: () => { bmi: number; category: string; color: string; advice: string };
  triggerDemoLogin: () => Promise<boolean>;
}

const defaultExercises: Exercise[] = [
  {
    id: 'ex-1',
    name: 'Barbell Bench Press',
    description: 'Classic chest exercise targeting pectorals, triceps, and anterior deltoids.',
    category: 'strength',
    duration: 10,
    calories: 80,
    instructions: [
      'Lie flat on the bench, grip the barbell slightly wider than shoulder-width.',
      'Unrack the bar and lower it slowly to your mid-chest level.',
      'Push the barbell back up powerfully, keeping your elbows slightly tucked.'
    ]
  },
  {
    id: 'ex-2',
    name: 'Vinyasa Sun Salutation',
    description: 'Flowing series of yoga poses synced with breath to improve flexibility and core strength.',
    category: 'yoga',
    duration: 15,
    calories: 60,
    instructions: [
      'Stand in Mountain pose, inhale and sweep arms overhead.',
      'Exhale and fold forward. Inhale and lift halfway.',
      'Step back into Plank, lower to Chaturanga, push up into upward dog, and push back to downward dog.'
    ]
  },
  {
    id: 'ex-3',
    name: 'High-Intensity Burpees',
    description: 'Full-body cardiovascular movement designed to spike heart rate and burn calories rapidly.',
    category: 'hiit',
    duration: 5,
    calories: 75,
    instructions: [
      'Stand straight, drop into a squat, and place hands on the floor.',
      'Jump feet back into a plank and complete a push-up.',
      'Jump feet back to squat, then explode vertically into a jump, clapping hands overhead.'
    ]
  },
  {
    id: 'ex-4',
    name: 'Treadmill Hill Intervals',
    description: 'Staggered cardio routine alternating speed and incline to burn fat.',
    category: 'cardio',
    duration: 20,
    calories: 180,
    instructions: [
      'Warm up for 3 minutes at a moderate walk.',
      'Increase incline to 6% and run at 80% effort for 1 minute.',
      'Lower incline to 1% and recover with a light jog for 2 minutes. Repeat 5 times.'
    ]
  }
];

const defaultRoutines: Routine[] = [
  {
    id: 'rt-1',
    name: 'Premium Power Builder',
    description: 'High intensity strength routine designed for muscle hypertrophy.',
    exercises: [
      defaultExercises[0],
      defaultExercises[2]
    ],
    isAiGenerated: false
  },
  {
    id: 'rt-2',
    name: 'Yoga Morning Awakening',
    description: 'Start your day with dynamic stretching and mindfulness exercises.',
    exercises: [
      defaultExercises[1]
    ],
    isAiGenerated: false
  }
];

const defaultWeightHistory: WeightLog[] = [
  { date: '2026-06-18', weight: 81.2, calories: 2100 },
  { date: '2026-06-25', weight: 80.8, calories: 1950 },
  { date: '2026-07-02', weight: 80.1, calories: 1800 },
  { date: '2026-07-09', weight: 79.5, calories: 1900 },
  { date: '2026-07-16', weight: 78.9, calories: 1850 }
];

const defaultProfile: UserProfile = {
  height: 0,
  weight: 0,
  age: 0,
  goal: 'maintain',
  activityLevel: 'moderate',
  calorieTarget: 0,
  isOnboarded: false
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data: sessionData, isPending } = authClient.useSession();
  
  const [exercises, setExercises] = useState<Exercise[]>(defaultExercises);
  const [routines, setRoutines] = useState<Routine[]>(defaultRoutines);
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  const [progressPhotos, setProgressPhotos] = useState<ProgressPhoto[]>([]);
  const [weightHistory, setWeightHistory] = useState<WeightLog[]>(defaultWeightHistory);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isDbConnected, setIsDbConnected] = useState(false);

  // Synchronize authentication and database data
  useEffect(() => {
    const fetchData = async () => {
      if (sessionData?.user) {
        try {
          // Fetch all data from Express backend in parallel
          const [prof, foods, rts, exers, photos] = await Promise.all([
            apiGet<any>('/profile'),
            apiGet<any[]>('/nutrition'),
            apiGet<any[]>('/routines'),
            apiGet<any[]>('/exercises'),
            apiGet<any[]>('/photos'),
          ]);

          if (prof && (prof.height !== undefined || prof.isOnboarded !== undefined)) {
            setProfile(prof);
          }
          setIsDbConnected(true);
          if (Array.isArray(foods)) setFoodLogs(foods);
          if (Array.isArray(rts)) setRoutines([...defaultRoutines, ...rts]);
          if (Array.isArray(exers)) setExercises([...defaultExercises, ...exers]);
          if (Array.isArray(photos)) setProgressPhotos(photos);
        } catch (error) {
          console.error("Error connecting to Express backend, using fallback storage:", error);
          setIsDbConnected(false);
          loadLocalFallback();
        }
      } else {
        // Logged out: load from local storage
        loadLocalFallback();
      }
      setIsLoading(false);
    };

    if (!isPending) {
      fetchData();
    }
  }, [sessionData, isPending]);

  const loadLocalFallback = () => {
    if (typeof window !== 'undefined') {
      const cachedProfile = localStorage.getItem('fit_profile');
      const cachedFoods = localStorage.getItem('fit_foods');
      const cachedRoutines = localStorage.getItem('fit_routines');
      const cachedExercises = localStorage.getItem('fit_exercises');
      const cachedPhotos = localStorage.getItem('fit_photos');
      const cachedWeight = localStorage.getItem('fit_weights');

      if (cachedProfile) setProfile(JSON.parse(cachedProfile));
      if (cachedFoods) setFoodLogs(JSON.parse(cachedFoods));
      if (cachedRoutines) setRoutines([...defaultRoutines, ...JSON.parse(cachedRoutines)]);
      if (cachedExercises) setExercises([...defaultExercises, ...JSON.parse(cachedExercises)]);
      if (cachedPhotos) setProgressPhotos(JSON.parse(cachedPhotos));
      if (cachedWeight) setWeightHistory(JSON.parse(cachedWeight));
    }
  };

  const syncLocalItem = (key: string, data: any) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(data));
    }
  };

  // Profile Update
  const updateProfile = async (updatedFields: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updatedFields };
    setProfile(newProfile);

    // Sync weight change to weight history list
    if (updatedFields.weight) {
      const todayStr = new Date().toISOString().split('T')[0];
      setWeightHistory(prev => {
        const index = prev.findIndex(w => w.date === todayStr);
        let updatedWeights;
        if (index > -1) {
          updatedWeights = [...prev];
          updatedWeights[index] = {
            ...updatedWeights[index],
            weight: updatedFields.weight!
          };
        } else {
          updatedWeights = [...prev, { date: todayStr, weight: updatedFields.weight!, calories: newProfile.calorieTarget }];
        }
        syncLocalItem('fit_weights', updatedWeights);
        return updatedWeights;
      });
    }

    syncLocalItem('fit_profile', newProfile);

    if (sessionData?.user && isDbConnected) {
      try {
        await apiPost('/profile', newProfile);
      } catch (err) {
        console.error("Failed to sync profile to DB:", err);
      }
    }
  };

  // Nutrition
  const addFoodLog = async (name: string, calories: number) => {
    const today = new Date().toISOString().split('T')[0];
    const newLog: FoodLog = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      calories,
      date: today
    };

    setFoodLogs(prev => {
      const updated = [newLog, ...prev];
      syncLocalItem('fit_foods', updated);
      return updated;
    });

    // Also update weight log calorie intake for today
    setWeightHistory(prev => {
      const index = prev.findIndex(w => w.date === today);
      let updatedWeights;
      if (index > -1) {
        updatedWeights = [...prev];
        updatedWeights[index] = {
          ...updatedWeights[index],
          calories: updatedWeights[index].calories + calories
        };
      } else {
        updatedWeights = [...prev, { date: today, weight: profile.weight, calories: calories }];
      }
      syncLocalItem('fit_weights', updatedWeights);
      return updatedWeights;
    });

    if (sessionData?.user && isDbConnected) {
      try {
        await apiPost('/nutrition', newLog);
      } catch (err) {
        console.error("Failed to sync food log:", err);
      }
    }
  };

  const deleteFoodLog = async (id: string) => {
    setFoodLogs(prev => {
      const updated = prev.filter(f => f.id !== id);
      syncLocalItem('fit_foods', updated);
      return updated;
    });

    if (sessionData?.user && isDbConnected) {
      try {
        await apiDelete('/nutrition', { id });
      } catch (err) {
        console.error("Failed to delete food log:", err);
      }
    }
  };

  // Custom Exercises
  const addExercise = async (ex: Omit<Exercise, 'id'>) => {
    const newEx: Exercise = {
      ...ex,
      id: 'ex-user-' + Math.random().toString(36).substr(2, 9)
    };

    setExercises(prev => {
      const userExs = prev.filter(e => e.id.startsWith('ex-user-'));
      const updatedUserExs = [...userExs, newEx];
      syncLocalItem('fit_exercises', updatedUserExs);
      return [...defaultExercises, ...updatedUserExs];
    });

    if (sessionData?.user && isDbConnected) {
      try {
        await apiPost('/exercises', newEx);
      } catch (err) {
        console.error("Failed to sync custom exercise:", err);
      }
    }
  };

  const deleteExercise = async (id: string) => {
    setExercises(prev => {
      const updated = prev.filter(e => e.id !== id);
      const userExs = updated.filter(e => e.id.startsWith('ex-user-'));
      syncLocalItem('fit_exercises', userExs);
      return updated;
    });

    if (sessionData?.user && isDbConnected) {
      try {
        await apiDelete('/exercises', { id });
      } catch (err) {
        console.error("Failed to delete exercise:", err);
      }
    }
  };

  // Routines
  const addRoutine = async (rt: Omit<Routine, 'id'>) => {
    const newRt: Routine = {
      ...rt,
      id: 'rt-user-' + Math.random().toString(36).substr(2, 9)
    };

    setRoutines(prev => {
      const userRts = prev.filter(r => r.id.startsWith('rt-user-'));
      const updatedUserRts = [...userRts, newRt];
      syncLocalItem('fit_routines', updatedUserRts);
      return [...defaultRoutines, ...updatedUserRts];
    });

    if (sessionData?.user && isDbConnected) {
      try {
        await apiPost('/routines', newRt);
      } catch (err) {
        console.error("Failed to sync routine:", err);
      }
    }
  };

  const deleteRoutine = async (id: string) => {
    setRoutines(prev => {
      const updated = prev.filter(r => r.id !== id);
      const userRts = updated.filter(r => r.id.startsWith('rt-user-'));
      syncLocalItem('fit_routines', userRts);
      return updated;
    });

    if (sessionData?.user && isDbConnected) {
      try {
        await apiDelete('/routines', { id });
      } catch (err) {
        console.error("Failed to delete routine:", err);
      }
    }
  };

  // Progress Photos
  const uploadProgressPhoto = async (photoUrl: string, aiNote: string) => {
    const newPhoto: ProgressPhoto = {
      id: 'photo-' + Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0],
      photoUrl,
      aiNote
    };

    setProgressPhotos(prev => {
      const updated = [newPhoto, ...prev];
      syncLocalItem('fit_photos', updated);
      return updated;
    });

    if (sessionData?.user && isDbConnected) {
      try {
        await apiPost('/photos', newPhoto);
      } catch (err) {
        console.error("Failed to sync progress photo:", err);
      }
    }
  };

  const deleteProgressPhoto = async (id: string) => {
    setProgressPhotos(prev => {
      const updated = prev.filter(p => p.id !== id);
      syncLocalItem('fit_photos', updated);
      return updated;
    });

    if (sessionData?.user && isDbConnected) {
      try {
        await apiDelete('/photos', { id });
      } catch (err) {
        console.error("Failed to delete progress photo:", err);
      }
    }
  };

  // BMI calculations
  const calculateBmi = () => {
    const heightInMeters = profile.height / 100;
    if (heightInMeters <= 0) return { bmi: 0, category: 'N/A', color: 'text-gray-500', advice: 'Enter a valid height.' };
    
    const bmi = parseFloat((profile.weight / (heightInMeters * heightInMeters)).toFixed(1));
    
    let category = '';
    let color = '';
    let advice = '';

    if (bmi < 18.5) {
      category = 'Underweight';
      color = 'text-blue-500';
      advice = 'We recommend a slight caloric surplus (bulking mode) with compound resistance exercises to build lean muscle safely.';
    } else if (bmi >= 18.5 && bmi < 25) {
      category = 'Healthy Weight';
      color = 'text-brand-green';
      advice = 'Excellent. Maintain your physical stats or toggle clean bulk / slow cut based on your definition goals.';
    } else if (bmi >= 25 && bmi < 30) {
      category = 'Overweight';
      color = 'text-orange-500';
      advice = 'We recommend a caloric deficit (cutting mode) alongside consistent cardio and high-intensity interval training.';
    } else {
      category = 'Obese';
      color = 'text-red-500';
      advice = 'Focus on cardiovascular health, a sustainable caloric deficit, and consistency. Start with moderate low-impact activities.';
    }

    return { bmi, category, color, advice };
  };

  // Seed demo account trigger
  const triggerDemoLogin = async () => {
    try {
      // Direct call to register/sign-in a demo user on Better Auth
      const demoEmail = 'demo@fittrack.ai';
      const demoPassword = 'password123';

      // Attempt registration first. If exists, sign-in.
      try {
        await authClient.signUp.email({
          email: demoEmail,
          password: demoPassword,
          name: 'FitTrack Demo Account',
        });
      } catch (e) {
        // Fall through to sign in if user already exists
      }

      const res = await authClient.signIn.email({
        email: demoEmail,
        password: demoPassword
      });

      return !!res.data;
    } catch (err) {
      console.error("Demo login error:", err);
      // Fallback: simulate login on frontend by creating a mock session
      window.location.href = '/dashboard';
      return true;
    }
  };

  return (
    <AppContext.Provider
      value={{
        exercises,
        routines,
        foodLogs,
        progressPhotos,
        weightHistory,
        profile,
        isLoading,
        isDbConnected,
        userSession: sessionData,
        updateProfile,
        addFoodLog,
        deleteFoodLog,
        addExercise,
        deleteExercise,
        addRoutine,
        deleteRoutine,
        uploadProgressPhoto,
        deleteProgressPhoto,
        calculateBmi,
        triggerDemoLogin
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
