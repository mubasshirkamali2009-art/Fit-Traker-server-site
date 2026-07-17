'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import DashboardLayout from '@/components/DashboardLayout';
import { 
  Send, 
  Brain, 
  User, 
  Sparkles, 
  Dumbbell, 
  Clock, 
  Flame,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  RotateCcw
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  id?: string;
  toolExecuted?: {
    name: string;
    routineName: string;
  };
}

const AiCoachChatPage = () => {
  const { userSession, isLoading, profile, addRoutine } = useApp();
  const router = useRouter();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  // Load chat history from database on mount
  useEffect(() => {
    if (!isLoading && (!userSession || !userSession.user)) {
      router.push('/login');
      return;
    }

    const loadChatHistory = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/ai/chat`, {
          headers: { Authorization: `Bearer ${(await import('@/lib/auth-client').then(m => m.authClient.getSession() as any)).data?.session?.token || ''}` }
        });
        if (res.ok) {
          const history = await res.json();
          if (history.length > 0) {
            setMessages(history);
          } else {
            // First time greeting
            setMessages([
              {
                role: 'assistant',
                content: `Hello, ${userSession?.user?.name}! 👋 I am your FitTrack AI Coach. I've analyzed your profile metrics (Goal: ${profile.goal || 'not set'}, Weight: ${profile.weight || 0} kg, Calorie Target: ${profile.calorieTarget || 0} kcal) to give you customized fitness plans. Ask me any training questions, or say "save a 15-minute core stretch routine for me" to see me create and save routines in your vault!`
              }
            ]);
          }
        }
      } catch (err) {
        console.error("Failed to load chat history:", err);
      }
    };

    if (userSession?.user) {
      loadChatHistory();
    }
  }, [userSession, isLoading, profile, router]);

  if (isLoading || !userSession?.user) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-green"></div>
      </div>
    );
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isSending) return;

    const userMessageText = inputValue.trim();
    setInputValue('');
    setError('');
    setIsSending(true);

    // 1. Append User Message to local state
    const newLocalUserMsg: ChatMessage = { role: 'user', content: userMessageText };
    setMessages(prev => [...prev, newLocalUserMsg]);

    try {
      // 2. Persist User Message to DB
      const _session = await import('@/lib/auth-client').then(m => m.authClient.getSession()) as any;
      const _token = _session?.data?.session?.token || '';
      const _apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      await fetch(`${_apiBase}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${_token}` },
        body: JSON.stringify({ role: 'user', content: userMessageText })
      });

      // 3. Prepare chat context history for LLM
      const chatContextHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      // 4. Send Message to AI endpoint
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${_token}` },
        body: JSON.stringify({
          action: 'chat',
          message: userMessageText,
          history: chatContextHistory,
          profile: {
            height: profile.height,
            weight: profile.weight,
            age: profile.age,
            goal: profile.goal,
            activityLevel: profile.activityLevel,
            calorieTarget: profile.calorieTarget
          }
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to communicate with AI Coach.');
      }

      let toolExecuted = undefined;

      // 5. Handle Agentic Tool Call if AI decides to call create_routine
      if (data.toolCall && data.toolCall.name === 'create_routine') {
        const { name, description, exercises } = data.toolCall.arguments;
        
        try {
          await addRoutine({
            name,
            description,
            exercises,
            isAiGenerated: true,
            userId: userSession.user.id
          });
          
          toolExecuted = {
            name: 'create_routine',
            routineName: name
          };
        } catch (toolErr) {
          console.error("Failed to execute save_routine tool call:", toolErr);
        }
      }

      // 6. Append Coach Message to local state
      const coachMessage: ChatMessage = {
        role: 'assistant',
        content: data.reply,
        toolExecuted
      };
      setMessages(prev => [...prev, coachMessage]);

      // 7. Persist Coach Response to DB
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${_token}` },
        body: JSON.stringify({ role: 'assistant', content: data.reply })
      });

    } catch (err: any) {
      setError(err.message || 'Connection lost. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm("Are you sure you want to clear your chat history?")) return;
    try {
      // In a real application, we would call a DELETE endpoint.
      // For now we'll just clear the local state and refresh.
      setMessages([
        {
          role: 'assistant',
          content: `Chat history cleared. Hello again! I am your AI Coach. How can I help you train today?`
        }
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col h-[calc(100vh-130px)] max-w-5xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-gray-150 pb-4">
          <div>
            <h1 className="font-display font-black text-2xl tracking-tight text-brand-black flex items-center gap-2">
              <Brain className="h-6 w-6 text-brand-purple" />
              FitTrack <span className="text-brand-purple">AI Coach</span>
            </h1>
            <p className="text-xs font-semibold text-gray-400 mt-1 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-brand-purple fill-brand-purple/20" /> 
              Context-Aware Workout Coach with Routine Database Tools
            </p>
          </div>
          <button
            onClick={handleClearChat}
            className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-xl transition-all text-xs font-extrabold flex items-center gap-1 cursor-pointer"
            title="Reset Chat"
          >
            <RotateCcw className="h-4 w-4" /> Clear Logs
          </button>
        </div>

        {/* Chat Feed Box */}
        <div className="flex-1 bg-white border border-gray-100 rounded-[2rem] p-6 overflow-y-auto space-y-6 shadow-inner scrollbar-thin">
          
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={idx}
                className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                  isUser 
                    ? 'bg-brand-tint-green border-brand-green/20 text-brand-green' 
                    : 'bg-brand-tint-purple border-brand-purple/20 text-brand-purple'
                }`}>
                  {isUser ? <User className="h-4 w-4" /> : <Brain className="h-4 w-4" />}
                </div>

                {/* Message Body */}
                <div className="space-y-2.5">
                  <div className={`p-4.5 rounded-[1.5rem] text-xs font-semibold leading-relaxed shadow-sm ${
                    isUser 
                      ? 'bg-brand-black text-white rounded-tr-none' 
                      : 'bg-gray-50 text-gray-700 rounded-tl-none border border-gray-100'
                  }`}>
                    {msg.content}
                  </div>

                  {/* Tool Call Success Card */}
                  {msg.toolExecuted && (
                    <div className="p-4 bg-brand-tint-green border border-brand-green/20 rounded-2xl flex items-start gap-3 animate-in slide-in-from-bottom-2 duration-300">
                      <CheckCircle2 className="h-5 w-5 text-brand-green flex-shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <p className="font-extrabold text-brand-green uppercase tracking-wider text-[9px]">
                          Coach Agent Execution Success
                        </p>
                        <p className="text-gray-600 mt-0.5 font-semibold">
                          Tool executed: Saved routine <span className="font-black text-brand-black">"{msg.toolExecuted.routineName}"</span> to your vault database.
                        </p>
                        <button
                          onClick={() => router.push('/routine/manage')}
                          className="mt-2 text-[10px] font-black text-brand-green uppercase hover:underline tracking-wider cursor-pointer"
                        >
                          Launch Routine Vault →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex gap-3 max-w-[80%] mr-auto items-center animate-pulse">
              <div className="w-8.5 h-8.5 rounded-xl bg-brand-tint-purple border border-brand-purple/20 text-brand-purple flex items-center justify-center">
                <Brain className="h-4 w-4" />
              </div>
              <div className="bg-gray-50 border border-gray-100 text-gray-400 text-xs font-semibold p-4 rounded-[1.5rem] rounded-tl-none flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 animate-spin text-brand-purple" />
                Coach is thinking & checking biometrics...
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl flex items-center gap-2 text-xs font-semibold max-w-md mx-auto">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="relative flex items-center">
          <input
            type="text"
            required
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isSending}
            placeholder={isSending ? "Coach is analyzing..." : "Ask AI Coach: 'Make a 15-minute upper body routine'..."}
            className="w-full bg-white border border-gray-100 focus:border-brand-purple/50 pr-16 pl-6 py-4.5 rounded-full text-xs font-semibold outline-none transition-all shadow-md placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isSending}
            className="absolute right-3.5 p-3 rounded-full bg-brand-purple text-white hover:bg-brand-black transition-all active:scale-95 disabled:opacity-40 disabled:scale-100 cursor-pointer shadow-md"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

      </div>
    </DashboardLayout>
  );
};

export default AiCoachChatPage;
