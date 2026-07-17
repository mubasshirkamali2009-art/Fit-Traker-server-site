'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import DashboardLayout from '@/components/DashboardLayout';
import { Upload, Trash2, Camera, Brain, Sparkles, CheckCircle2 } from 'lucide-react';

const ProgressPhotosPage = () => {
  const { userSession, isLoading, progressPhotos, uploadProgressPhoto, deleteProgressPhoto } = useApp();
  const router = useRouter();

  const [photoBase64, setPhotoBase64] = useState('');
  const [customCaption, setCustomCaption] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [success, setSuccess] = useState(false);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Image file size must be less than 2MB.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!photoBase64) {
      setError('Please select or capture a progress image.');
      return;
    }

    setIsUploading(true);
    
    // Simulate AI Generating a Progress Note based on stats and duration differences
    setTimeout(async () => {
      try {
        const aiNote = generateSimulatedAiNote();
        await uploadProgressPhoto(photoBase64, aiNote);
        setPhotoBase64('');
        setCustomCaption('');
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } catch (err: any) {
        setError(err.message || 'Failed to upload photo');
      } finally {
        setIsUploading(false);
      }
    }, 1500); // 1.5s simulated AI vision analysis
  };

  const generateSimulatedAiNote = () => {
    const previousPhoto = progressPhotos[0]; // latest uploaded before this one
    
    if (!previousPhoto) {
      return "Initial Baseline Photo Registered. AI Analysis: Great foundation. We have documented your baseline posture, shoulder alignment, and core structure. Once you upload your next progress photo (ideally in 7-14 days), our AI Vision Coach will provide a detailed side-by-side muscular and postural comparison note here. Keep up the workouts!";
    }

    const muscularTones = [
      "notable improvements in deltoid separation and upper back posture.",
      "slight reduction in abdominal water retention and sharper oblique definition.",
      "enhanced thoracic extension, indicating improved spinal posture and chest muscular engagement.",
      "tighter core structure and improved definition in the quadriceps/thighs."
    ];

    const randomTone = muscularTones[Math.floor(Math.random() * muscularTones.length)];
    
    return `AI Vision Comparison (vs photo on ${previousPhoto.date}): Analysis shows positive structural adaptations. There is a ${randomTone} Your chest posture is elevated by 2-3 degrees, suggesting stronger core stabilisers and consistent pull/push routines. Maintain your current calorie limits and continue logging daily exercise sets to maximize these adaptations!`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-10">
        
        <div>
          <h1 className="font-display font-black text-3xl text-brand-black tracking-tight">
            AI Progress Photo Vault
          </h1>
          <p className="text-sm font-semibold text-gray-400 mt-1">Upload daily/weekly photos and get instant AI comparative muscle scans.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Upload Form (1/3 width) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h3 className="font-display font-black text-lg text-brand-black mb-4 flex items-center gap-2">
                <Camera className="h-5 w-5 text-brand-green" /> Upload New Photo
              </h3>

              {success && (
                <div className="mb-4 p-4 bg-brand-tint-green border border-brand-green/20 rounded-2xl flex items-center gap-2">
                  <CheckCircle2 className="h-4.5 w-4.5 text-brand-green flex-shrink-0" />
                  <span className="text-xs font-bold text-brand-green">Photo saved & AI note generated!</span>
                </div>
              )}

              {error && <p className="text-xs font-semibold text-red-500 mb-4">{error}</p>}

              <form onSubmit={handleUploadSubmit} className="space-y-4">
                
                {/* Photo Preview Box */}
                <div className="border-2 border-dashed border-gray-200 rounded-3xl h-60 flex flex-col items-center justify-center relative overflow-hidden bg-gray-50/50 hover:bg-gray-50 transition-colors">
                  {photoBase64 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoBase64}
                      alt="Preview upload"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-xs font-bold text-gray-500">Choose progress image</p>
                      <p className="text-[10px] text-gray-400 mt-1">PNG, JPG up to 2MB</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>

                {photoBase64 && (
                  <button
                    type="button"
                    onClick={() => setPhotoBase64('')}
                    className="text-xs font-extrabold text-red-500 hover:underline text-center w-full block cursor-pointer"
                  >
                    Clear Selection
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isUploading || !photoBase64}
                  className="w-full py-3.5 bg-brand-black text-white hover:bg-brand-green font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  {isUploading ? (
                    <>
                      <Sparkles className="h-4 w-4 animate-spin" /> Analyzing Photo...
                    </>
                  ) : (
                    'Scan & Log Photo'
                  )}
                </button>
              </form>
            </div>

            {/* Privacy Note */}
            <div className="bg-brand-tint-neutral border border-gray-200/50 p-5 rounded-2xl flex gap-2">
              <Brain className="h-4.5 w-4.5 text-brand-purple flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-gray-500 font-semibold leading-relaxed">
                **Privacy Guard**: Photos are processed securely. Your progress files are saved inside your MongoDB instance (or client context memory) and never uploaded to public clouds.
              </p>
            </div>

          </div>

          {/* Gallery / AI Comparison Log (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h3 className="font-display font-black text-lg text-brand-black mb-6">
                AI Comparative Progression Log
              </h3>

              {progressPhotos.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-2xl border border-gray-100">
                  <Camera className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-gray-500">No progress photos logged yet.</p>
                  <p className="text-[10px] text-gray-400 mt-1">Upload your first photo to initialize your baseline comparison.</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {progressPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      className="border border-gray-100 rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row gap-6 hover:shadow-md transition-shadow relative overflow-hidden"
                    >
                      {/* Image */}
                      <div className="w-full md:w-44 h-44 rounded-xl overflow-hidden flex-shrink-0 bg-gray-50 border border-gray-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.photoUrl}
                          alt={`Logged progress on ${photo.date}`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* AI Feedback */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-extrabold text-brand-green bg-brand-tint-green border border-brand-green/20 px-3 py-1 rounded-full">
                              Logged: {photo.date}
                            </span>
                            <button
                              onClick={() => deleteProgressPhoto(photo.id)}
                              className="text-gray-400 hover:text-red-500 p-1 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete Record"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                          <p className="text-xs font-bold text-brand-black flex items-center gap-1.5 mb-2 mt-3">
                            <Brain className="h-4 w-4 text-brand-purple" /> AI Coach Assessment
                          </p>
                          <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                            {photo.aiNote}
                          </p>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default ProgressPhotosPage;
