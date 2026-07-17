'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp, Exercise } from '@/context/AppContext';
import { Play, Pause, SkipForward, CheckCircle2, ChevronLeft, Volume2, VolumeX, Camera, CameraOff, Brain } from 'lucide-react';

const LiveWorkoutPage = () => {
  const { routineId } = useParams();
  const router = useRouter();
  const { userSession, isLoading, routines } = useApp();

  const routine = routines.find((r) => r.id === routineId);

  // Active workout state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [timer, setTimer] = useState(0); // active exercise timer
  const [isPaused, setIsPaused] = useState(true);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Camera stream refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  // Speech synthesiser state
  const speechRef = useRef<SpeechSynthesis | null>(null);

  // Track timer interval
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load Speech API
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      speechRef.current = window.speechSynthesis;
    }
  }, []);

  // Protect route
  useEffect(() => {
    if (!isLoading && (!userSession || !userSession.user)) {
      router.push('/login');
    }
  }, [userSession, isLoading, router]);

  // Load routine details
  useEffect(() => {
    if (routine && routine.exercises[0]) {
      setTimer(routine.exercises[0].duration * 60); // convert mins to seconds
    }
  }, [routine]);

  // Initialize camera feed on mount
  useEffect(() => {
    const startCamera = async () => {
      setCameraError('');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 480 },
          audio: false
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraActive(true);
        }
      } catch (err: any) {
        console.error("Camera access failed:", err);
        setCameraError("Camera permission blocked or unavailable. Form checking disabled.");
        setCameraActive(false);
      }
    };

    if (routine) {
      startCamera();
    }

    // Cleanup camera streams on unmount
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [routine]);

  // Voice Coach speak function
  const speakText = (text: string) => {
    if (!speechRef.current || voiceMuted) return;
    
    // Cancel ongoing speech
    speechRef.current.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.1;
    speechRef.current.speak(utterance);
  };

  // Welcome announcement when routine loads
  useEffect(() => {
    if (routine && !isLoading) {
      speakText(`Starting routine: ${routine.name}. There are ${routine.exercises.length} movements today. Let's start with ${routine.exercises[0].name}. Prepare your posture.`);
    }
  }, [routine, isLoading]);

  // Trigger exercise transitions & vocal announcements
  useEffect(() => {
    if (routine && routine.exercises[currentStepIndex] && !completed) {
      const activeExercise = routine.exercises[currentStepIndex];
      speakText(`Next exercise: ${activeExercise.name}. Duration is ${activeExercise.duration} minutes. Let's do this.`);
      setTimer(activeExercise.duration * 60);
      setIsPaused(true);
    }
  }, [currentStepIndex, routine, completed]);

  // Main timer tick logic
  useEffect(() => {
    if (!isPaused && timer > 0) {
      intervalRef.current = setInterval(() => {
        setTimer((prev) => {
          // Voice cues at milestones
          if (prev === 31) speakText("30 seconds remaining! You got this, keep pushing!");
          if (prev === 11) speakText("10 seconds left. Almost there, lock in your form!");
          if (prev === 6) speakText("5, 4, 3, 2, 1");
          
          if (prev <= 1) {
            handleStepNext();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPaused, timer]);

  if (isLoading || !userSession?.user) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-green"></div>
      </div>
    );
  }

  if (!routine) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="font-display font-black text-3xl text-brand-black mb-4">Routine Not Found</h2>
        <p className="text-gray-500 font-semibold mb-6">The routine you requested does not exist.</p>
        <button
          onClick={() => router.push('/routine/manage')}
          className="bg-brand-green text-white font-bold px-6 py-3 rounded-2xl hover:bg-brand-green/90 transition-all"
        >
          Return to Routines
        </button>
      </div>
    );
  }

  const exercisesList = routine.exercises;
  const activeEx = exercisesList[currentStepIndex];

  const handleStepNext = () => {
    if (currentStepIndex < exercisesList.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      setCompleted(true);
      speakText("Routine complete. Fantastic job working out with FitTrack AI today. Rest well!");
    }
  };

  const handleStepPrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Back Button */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => router.push('/routine/manage')}
          className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-brand-black transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" /> End Workout
        </button>
        <button
          onClick={() => setVoiceMuted(!voiceMuted)}
          className="p-3 bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-2xl text-gray-500 hover:text-brand-black transition-all flex items-center gap-2 text-xs font-bold cursor-pointer"
        >
          {voiceMuted ? <VolumeX className="h-4 w-4 text-red-500" /> : <Volume2 className="h-4 w-4 text-brand-green" />}
          AI Coach {voiceMuted ? 'Muted' : 'Speaking'}
        </button>
      </div>

      {completed ? (
        /* Completed Screen */
        <div className="max-w-xl mx-auto bg-white border border-gray-100 rounded-[2.5rem] p-8 sm:p-12 text-center space-y-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-44 h-44 bg-brand-green/10 rounded-full blur-3xl -mr-10 -mt-10" />
          
          <div className="inline-flex items-center justify-center p-4 bg-brand-tint-green border border-brand-green/20 text-brand-green rounded-full mb-2">
            <CheckCircle2 className="h-12 w-12" />
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-brand-black leading-tight">
            Workout Completed!
          </h1>
          <p className="text-sm font-semibold text-gray-500 max-w-sm mx-auto leading-relaxed">
            Excellent work! You completed the **{routine.name}** session. Let's log your efforts and keep up the momentum.
          </p>

          <div className="grid grid-cols-2 gap-4 bg-gray-50 p-5 rounded-2xl">
            <div>
              <div className="text-[10px] text-gray-400 font-extrabold uppercase">TOTAL TIME</div>
              <div className="text-lg font-black text-brand-black">
                {exercisesList.reduce((sum, item) => sum + item.duration, 0)} Mins
              </div>
            </div>
            <div>
              <div className="text-[10px] text-gray-400 font-extrabold uppercase">EST. BURNED</div>
              <div className="text-lg font-black text-brand-green">
                {exercisesList.reduce((sum, item) => sum + item.calories, 0)} kcal
              </div>
            </div>
          </div>

          <button
            onClick={() => router.push('/dashboard')}
            className="w-full py-4 bg-brand-black text-white hover:bg-brand-green text-xs font-black uppercase tracking-wider rounded-2xl transition-all shadow-md cursor-pointer"
          >
            Go to Dashboard
          </button>
        </div>
      ) : (
        /* Active Live Workout View */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          
          {/* Left Panel: Camera posture feedback & Timer widget */}
          <div className="flex flex-col gap-6">
            
            {/* Camera widget */}
            <div className="bg-brand-black rounded-[2rem] h-[340px] flex items-center justify-center relative overflow-hidden shadow-inner group">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover transform -scale-x-100"
              />
              
              {/* Webcam state overlay */}
              {!cameraActive && (
                <div className="absolute inset-0 bg-brand-black/95 flex flex-col items-center justify-center p-6 text-center text-white space-y-3">
                  <div className="p-3 bg-white/10 rounded-2xl">
                    <CameraOff className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="text-xs font-bold text-gray-400 max-w-xs leading-relaxed">
                    {cameraError || 'Loading local web camera preview stream...'}
                  </div>
                </div>
              )}

              {cameraActive && (
                <div className="absolute bottom-4 left-4 bg-brand-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 text-[10px] font-bold text-white">
                  <Camera className="h-3.5 w-3.5 text-brand-green" /> Live Posture Mirror
                </div>
              )}
            </div>

            {/* Workout Controls & Timer */}
            <div className="bg-white border border-gray-100 rounded-[2rem] p-6 sm:p-8 flex flex-col justify-between flex-1 shadow-sm">
              <div className="text-center py-6 space-y-2">
                <div className="text-[10px] text-gray-400 font-extrabold uppercase tracking-widest">
                  EXERCISE TIMER
                </div>
                <div className="font-display font-black text-6xl tracking-tight text-brand-black tabular-nums">
                  {formatTime(timer)}
                </div>
                <div className="text-xs font-bold text-gray-500">
                  Set {currentStepIndex + 1} of {exercisesList.length} • {activeEx.name}
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden mb-6">
                <div
                  className="bg-brand-green h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${((activeEx.duration * 60 - timer) / (activeEx.duration * 60)) * 100}%`
                  }}
                />
              </div>

              <div className="flex gap-4 items-center">
                {/* Play / Pause */}
                <button
                  onClick={() => {
                    setIsPaused(!isPaused);
                    speakText(isPaused ? "Resuming workout." : "Workout paused.");
                  }}
                  className={`flex-1 py-4 rounded-2xl flex items-center justify-center gap-2 text-xs font-black uppercase tracking-wider transition-all active:scale-95 shadow-sm cursor-pointer ${
                    isPaused 
                      ? 'bg-brand-green text-white hover:bg-brand-green/90 shadow-brand-green/10' 
                      : 'bg-brand-black text-white hover:bg-brand-black/90 shadow-brand-black/10'
                  }`}
                >
                  {isPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
                  {isPaused ? 'Resume' : 'Pause'}
                </button>

                {/* Skip */}
                <button
                  onClick={handleStepNext}
                  className="px-6 py-4 bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-2xl text-gray-600 hover:text-brand-black transition-colors flex items-center justify-center cursor-pointer"
                  title="Skip Exercise"
                >
                  <SkipForward className="h-4.5 w-4.5" />
                </button>
              </div>

            </div>

          </div>

          {/* Right Panel: Exercise Details, Steps instruction */}
          <div className="bg-white border border-gray-100 rounded-[2rem] p-6 sm:p-8 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex justify-between items-start border-b border-gray-50 pb-4 mb-6">
                <div>
                  <span className="text-[9px] uppercase font-black tracking-widest bg-brand-tint-green border border-brand-green/20 px-3 py-1 rounded-full text-brand-green">
                    Active Step
                  </span>
                  <h2 className="font-display font-black text-2xl text-brand-black mt-2">
                    {activeEx.name}
                  </h2>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-gray-400 font-extrabold uppercase">CALORIES</div>
                  <div className="text-sm font-black text-brand-green">{activeEx.calories} kcal</div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider mb-2">Description</h4>
                  <p className="text-xs font-semibold text-gray-500 leading-relaxed">{activeEx.description}</p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Brain className="h-4 w-4 text-brand-purple" /> Voice Coach instructions
                  </h4>
                  
                  <div className="space-y-3">
                    {activeEx.instructions.map((step, idx) => (
                      <div key={idx} className="flex gap-3 items-start bg-gray-50/50 p-3.5 rounded-2xl border border-gray-100/50">
                        <span className="flex-shrink-0 w-5.5 h-5.5 text-[10px] font-black bg-brand-black text-white rounded-lg flex items-center justify-center mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-xs font-semibold text-gray-600 leading-relaxed pt-0.5">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Steps list progress footer */}
            <div className="border-t border-gray-50 pt-6 mt-6 flex justify-between items-center text-xs font-extrabold text-gray-400">
              <button
                disabled={currentStepIndex === 0}
                onClick={handleStepPrev}
                className="hover:text-brand-green disabled:opacity-40 transition-colors cursor-pointer"
              >
                ← PREVIOUS SET
              </button>
              
              <span>
                STEP {currentStepIndex + 1} OF {exercisesList.length}
              </span>

              <button
                onClick={handleStepNext}
                className="hover:text-brand-green transition-colors cursor-pointer"
              >
                {currentStepIndex === exercisesList.length - 1 ? 'FINISH WORKOUT →' : 'NEXT SET →'}
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default LiveWorkoutPage;
