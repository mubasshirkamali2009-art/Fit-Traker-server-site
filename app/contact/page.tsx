'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, ChevronDown, ChevronUp, Mail, Phone, MapPin } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const faqs: FaqItem[] = [
  {
    question: "What is FitTrack AI, and how does the Voice Coach work?",
    answer: "FitTrack AI is a premium fitness companion app that helps you organize workouts, track daily food intake/calories, and analyze progress photos. During live workouts, we utilize the browser's Web Speech API to provide real-time vocal cues, exercise commands, and countdowns so you don't have to look at your phone screen."
  },
  {
    question: "Is there a real database connected to this application?",
    answer: "Yes! FitTrack AI uses MongoDB to store your profile settings, nutrition items, custom exercises, routines, and progress photos. Authentication details are securely handled by Better Auth. If MongoDB credentials are not provided during development, the application gracefully saves inputs inside local storage so you can still test it."
  },
  {
    question: "Can I customize the calorie recommendations or target weight?",
    answer: "Absolutely. Under the Profile page, you can update your physical metrics (Height, Weight, Age) and select your target goal (Cut, Bulk, or Maintain). The app automatically calculates your body-mass index (BMI) category and recalibrates daily targets accordingly."
  },
  {
    question: "Does the live workout tracker require camera access?",
    answer: "Camera access is optional. The camera feedback is rendered locally on your device screen using standard HTML5 MediaDevices APIs to help you check your posture. We do not transmit or save any of your video or image feed onto external servers—your privacy is completely protected."
  }
];

const ContactPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email && message) {
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    }
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-brand-green text-xs font-extrabold uppercase tracking-widest bg-brand-tint-green border border-brand-green/20 px-3.5 py-1.5 rounded-full inline-block mb-4">
          Support Center
        </span>
        <h1 className="font-display font-black text-4xl sm:text-5xl text-brand-black tracking-tight leading-tight">
          How can we help you?
        </h1>
        <p className="text-gray-500 font-semibold text-sm sm:text-base mt-3 leading-relaxed">
          Have questions about the AI Voice Coach, database setups, or custom exercise creation? Reach out directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start mb-20">
        
        {/* Contact Form & Success Card */}
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
          {submitted ? (
            <div className="py-8 text-center space-y-4">
              <div className="inline-flex items-center justify-center p-3 bg-brand-tint-green border border-brand-green/25 rounded-2xl text-brand-green mb-2">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="font-display font-black text-2xl text-brand-black">Message Sent Successfully!</h3>
              <p className="text-sm font-semibold text-gray-500 max-w-sm mx-auto">
                Thank you for contacting FitTrack AI support. Our staff will review your message and reply via email within 24 hours.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 px-6 py-2.5 bg-brand-black text-white text-xs font-bold uppercase rounded-xl hover:bg-brand-green transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-6">
              <h3 className="font-display font-black text-xl text-brand-black mb-2">Contact Our Support Team</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter name"
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-2">
                  Message Details
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we assist you with FitTrack AI..."
                  className="w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 focus:bg-white border border-gray-200 rounded-2xl text-sm font-semibold outline-none focus:border-brand-green transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-brand-black text-white hover:bg-brand-green rounded-2xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer"
              >
                Send Message <Send className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>

        {/* Contact info list */}
        <div className="bg-brand-tint-neutral border border-gray-200/50 rounded-3xl p-6 sm:p-8 space-y-6">
          <h3 className="font-display font-black text-lg text-brand-black mb-2">Direct Contact</h3>
          
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl text-brand-green border border-gray-100">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-extrabold uppercase">EMAIL SUPPORT</div>
                <div className="text-sm font-bold text-gray-700">support@fittrack.ai</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl text-brand-green border border-gray-100">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-extrabold uppercase">CALL US</div>
                <div className="text-sm font-bold text-gray-700">+1 (800) 555-0199</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl text-brand-green border border-gray-100">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-extrabold uppercase">HQ LOCATION</div>
                <div className="text-sm font-bold text-gray-700">San Francisco, CA</div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Accordion FAQ Grid */}
      <div className="max-w-4xl mx-auto space-y-6">
        <h2 className="font-display font-black text-2xl sm:text-3xl text-brand-black text-center mb-8">
          Frequently Asked Questions
        </h2>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-white border border-gray-100 rounded-2xl overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex justify-between items-center p-5 text-left font-bold text-sm sm:text-base text-brand-black hover:text-brand-green transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  {isOpen ? <ChevronUp className="h-5 w-5 text-brand-green" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
                </button>
                
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm font-semibold text-gray-500 leading-relaxed border-t border-gray-50 animate-in fade-in duration-200">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default ContactPage;
