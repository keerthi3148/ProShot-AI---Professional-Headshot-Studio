
import React, { useState, useRef } from 'react';
import Layout from './components/Layout';
import StyleGrid from './components/StyleGrid';
import { AppStep, HeadshotStyle, GeneratedImage } from './types';
import { generateHeadshot, editHeadshot } from './services/geminiService';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('upload');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<HeadshotStyle | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setStep('style');
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!sourceImage || !selectedStyle) return;

    setIsProcessing(true);
    setStep('process');
    setError(null);

    try {
      const result = await generateHeadshot(sourceImage, selectedStyle.prompt);
      setResultImage(result);
      setStep('edit');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during generation.');
      setStep('style');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEdit = async () => {
    if (!resultImage || !editPrompt.trim()) return;

    setIsProcessing(true);
    setError(null);

    try {
      const updatedImage = await editHeadshot(resultImage, editPrompt);
      setResultImage(updatedImage);
      setEditPrompt('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply edits.');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setSourceImage(null);
    setResultImage(null);
    setSelectedStyle(null);
    setStep('upload');
    setError(null);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Progress Header */}
        <div className="flex items-center justify-between mb-12">
          {['Upload', 'Choose Style', 'Studio', 'Refine'].map((label, idx) => {
            const steps: AppStep[] = ['upload', 'style', 'process', 'edit'];
            const isActive = steps[idx] === step;
            const isCompleted = steps.indexOf(step) > idx;
            
            return (
              <div key={label} className="flex flex-col items-center gap-2 flex-1 relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all
                  ${isActive ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200 scale-110' : 
                    isCompleted ? 'bg-indigo-100 border-indigo-100 text-indigo-600' : 'bg-white border-gray-200 text-gray-400'}`}
                >
                  {isCompleted ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className="text-sm font-bold">{idx + 1}</span>
                  )}
                </div>
                <span className={`text-xs font-semibold ${isActive ? 'text-indigo-600' : 'text-gray-400'}`}>
                  {label}
                </span>
                {idx < 3 && (
                  <div className={`absolute top-5 -right-1/2 w-full h-[2px] -z-10 bg-gray-100`}>
                    <div className={`h-full bg-indigo-600 transition-all duration-500 ${isCompleted ? 'w-full' : 'w-0'}`} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 animate-in fade-in slide-in-from-top-4">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Step Content */}
        <div className="min-h-[400px]">
          {step === 'upload' && (
            <div className="bg-white rounded-3xl p-12 border-2 border-dashed border-gray-200 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
                <svg className="w-10 h-10 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload your casual selfie</h2>
              <p className="text-gray-500 mb-8 max-w-sm">For best results, use a clear, well-lit photo of your face looking towards the camera.</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-indigo-100 transition-all transform hover:-translate-y-1"
              >
                Choose Photo
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
          )}

          {step === 'style' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Choose your style</h2>
                  <p className="text-gray-500">Pick the backdrop that best fits your professional needs.</p>
                </div>
                <button 
                  onClick={() => setStep('upload')}
                  className="text-sm font-semibold text-gray-500 hover:text-indigo-600"
                >
                  Change Photo
                </button>
              </div>
              
              <StyleGrid 
                selectedStyleId={selectedStyle?.id || null} 
                onSelect={setSelectedStyle} 
              />

              <div className="pt-8 flex justify-end">
                <button
                  disabled={!selectedStyle || isProcessing}
                  onClick={handleGenerate}
                  className={`px-10 py-4 rounded-2xl font-bold transition-all shadow-xl
                    ${selectedStyle && !isProcessing 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100' 
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                >
                  {isProcessing ? 'Initializing Studio...' : 'Enter Studio ✨'}
                </button>
              </div>
            </div>
          )}

          {step === 'process' && (
            <div className="flex flex-col items-center justify-center py-20 animate-in zoom-in-95">
              <div className="relative w-32 h-32 mb-8">
                <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                <div className="absolute inset-4 bg-indigo-50 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-indigo-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Developing your headshots...</h2>
              <p className="text-gray-500 animate-pulse">Our AI is meticulously lighting and framing your portrait.</p>
              <div className="mt-8 max-w-xs w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div className="bg-indigo-600 h-full animate-[loading_2s_ease-in-out_infinite]" style={{ width: '40%' }}></div>
              </div>
            </div>
          )}

          {step === 'edit' && resultImage && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-in fade-in slide-in-from-bottom-8 duration-500">
              {/* Image Preview */}
              <div className="space-y-4">
                <div className="relative group aspect-square rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                  <img 
                    src={resultImage} 
                    alt="Generated Headshot" 
                    className={`w-full h-full object-cover transition-opacity duration-300 ${isProcessing ? 'opacity-50' : 'opacity-100'}`}
                  />
                  {isProcessing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-sm">
                      <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                    </div>
                  )}
                  <div className="absolute top-4 left-4 bg-indigo-600/90 text-white px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">
                    {selectedStyle?.name}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = resultImage;
                      link.download = `proshot-ai-headshot-${Date.now()}.png`;
                      link.click();
                    }}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white h-14 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </button>
                  <button
                    onClick={reset}
                    className="w-14 h-14 bg-white border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-100 rounded-2xl flex items-center justify-center transition-all"
                    title="Start Over"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Edit Controls */}
              <div className="flex flex-col h-full space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Refine with AI</h2>
                  <p className="text-gray-500">Describe any changes you'd like to make.</p>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                  <label className="block text-sm font-bold text-gray-700">Prompt Edit</label>
                  <textarea
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="e.g., 'Change my tie to blue', 'Add a retro film filter', 'Make the lighting warmer'..."
                    className="w-full h-32 p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none text-sm"
                  />
                  <button
                    disabled={!editPrompt.trim() || isProcessing}
                    onClick={handleEdit}
                    className={`w-full h-12 rounded-xl font-bold transition-all
                      ${editPrompt.trim() && !isProcessing 
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md' 
                        : 'bg-gray-50 text-gray-300 cursor-not-allowed'}`}
                  >
                    {isProcessing ? 'Updating...' : 'Apply Refinement ✨'}
                  </button>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Try these edits:</h3>
                  <div className="flex flex-wrap gap-2">
                    {['Add glasses', 'Fix my smile', 'Change hair color', 'Add vintage filter', 'Blur background more'].map(suggestion => (
                      <button
                        key={suggestion}
                        onClick={() => setEditPrompt(suggestion)}
                        className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-medium hover:bg-indigo-100 transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-auto p-4 bg-blue-50 rounded-2xl flex gap-3 items-start">
                  <svg className="w-5 h-5 text-blue-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xs text-blue-700 leading-relaxed">
                    <strong>Tip:</strong> The edit tool works best for specific changes. Be descriptive! Your original photo remains safe in our secure studio environment.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
      `}</style>
    </Layout>
  );
};

export default App;
