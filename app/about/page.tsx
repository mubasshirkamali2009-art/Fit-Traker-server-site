import React from 'react';
import { Target, Heart, Award, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      
      {/* Header Banner */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-brand-purple text-xs font-extrabold uppercase tracking-widest bg-brand-tint-purple border border-brand-purple/20 px-3.5 py-1.5 rounded-full inline-block mb-4">
          Our Philosophy
        </span>
        <h1 className="font-display font-black text-4xl sm:text-5xl text-brand-black tracking-tight leading-tight">
          Not just another fitness app. <br />
          <span className="text-brand-purple">A dedicated AI coach.</span>
        </h1>
        <p className="text-gray-500 font-semibold text-base mt-4 leading-relaxed">
          We believe in simple, modern, motivating, and highly personalized training support for everyday gym-goers and home-workout enthusiasts.
        </p>
      </div>

      {/* Core Values / Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
        
        {/* Value 1 */}
        <div className="bg-brand-tint-green border border-brand-green/20 rounded-3xl p-8 flex flex-col justify-between h-[280px] shadow-sm hover:shadow-md transition-shadow">
          <div className="bg-white text-brand-green p-3 rounded-2xl w-fit shadow-sm">
            <Target className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display font-black text-xl text-brand-black mb-2">Goal Centered</h3>
            <p className="text-xs font-semibold text-gray-500 leading-relaxed">
              We design workout patterns that align specifically with your body goals—whether you are cutting weight or building lean muscle mass.
            </p>
          </div>
        </div>

        {/* Value 2 */}
        <div className="bg-brand-tint-purple border border-brand-purple/20 rounded-3xl p-8 flex flex-col justify-between h-[280px] shadow-sm hover:shadow-md transition-shadow">
          <div className="bg-white text-brand-purple p-3 rounded-2xl w-fit shadow-sm">
            <Heart className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display font-black text-xl text-brand-black mb-2">Everyday Health</h3>
            <p className="text-xs font-semibold text-gray-500 leading-relaxed">
              We focus on everyday wellness, calorie logging, and simple tracking—not clinical or medical parameters that clutter your dashboard.
            </p>
          </div>
        </div>

        {/* Value 3 */}
        <div className="bg-brand-tint-neutral border border-gray-200/50 rounded-3xl p-8 flex flex-col justify-between h-[280px] shadow-sm hover:shadow-md transition-shadow">
          <div className="bg-white text-brand-black p-3 rounded-2xl w-fit shadow-sm">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display font-black text-xl text-brand-black mb-2">AI Guidance</h3>
            <p className="text-xs font-semibold text-gray-500 leading-relaxed">
              Our unique AI Voice Coach talks you through routines, counts sets, and ensures you perform exercises correctly with absolute focus.
            </p>
          </div>
        </div>

      </div>

      {/* Brand CTA */}
      <div className="bg-brand-black rounded-[2.5rem] py-16 px-8 sm:px-16 text-center text-white relative overflow-hidden">
        {/* Dynamic decorative backdrop */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-green/20 rounded-full blur-[100px] -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-purple/20 rounded-full blur-[100px] -ml-20 -mb-20" />

        <div className="relative z-10 max-w-xl mx-auto space-y-6">
          <h2 className="font-display font-black text-3xl sm:text-4xl leading-tight">
            Ready to track your fitness with intelligence?
          </h2>
          <p className="text-sm text-gray-400 font-semibold leading-relaxed">
            Create an account in seconds, configure your BMI details, log your physical progress photos, and generate your customized routine today.
          </p>
          <div className="pt-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-brand-green text-white font-extrabold px-8 py-4 rounded-2xl hover:bg-brand-green/90 transition-all shadow-md shadow-brand-green/10 hover:shadow-lg active:scale-95 text-sm"
            >
              Get Started Free <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AboutPage;
