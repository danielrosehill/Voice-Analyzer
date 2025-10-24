
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { AnalysisResult } from './components/AnalysisResult';
import { Spinner } from './components/Spinner';
import { analyzeAudio } from './services/geminiService';
import type { AnalysisData } from './types';
import { HeaderIcon } from './components/icons';

const App: React.FC = () => {
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const handleFileSelect = (file: File | null) => {
    setAudioFile(file);
    setAnalysis(null);
    setError(null);
  };

  const handleAnalyzeClick = useCallback(async () => {
    if (!audioFile) {
      setError('Please select an audio file first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const result = await analyzeAudio(audioFile);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, [audioFile]);
  
  const resetState = () => {
    setAudioFile(null);
    setAnalysis(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <main className="w-full max-w-4xl mx-auto flex flex-col items-center">
        <header className="w-full text-center mb-8">
          <div className="flex justify-center items-center gap-4 mb-2">
            <HeaderIcon />
            <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
              Voice Analyzer AI
            </h1>
          </div>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Upload a voice recording to get an AI-powered analysis of accent, speech rate, and phonetic details.
          </p>
        </header>

        {!analysis && (
          <div className="w-full max-w-xl bg-slate-800/50 border border-slate-700 rounded-lg p-6 sm:p-8 shadow-2xl backdrop-blur-sm">
            <FileUpload onFileSelect={handleFileSelect} disabled={isLoading} />
            
            {error && <p className="mt-4 text-center text-red-400">{error}</p>}
            
            <div className="mt-6">
              <button
                onClick={handleAnalyzeClick}
                disabled={!audioFile || isLoading}
                className="w-full flex justify-center items-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
              >
                {isLoading ? (
                  <>
                    <Spinner />
                    Analyzing...
                  </>
                ) : (
                  'Analyze Voice'
                )}
              </button>
            </div>
          </div>
        )}

        {analysis && !isLoading && (
          <div className="w-full">
            <AnalysisResult data={analysis} fileName={audioFile?.name || 'audio file'} />
            <div className="mt-8 text-center">
               <button
                onClick={resetState}
                className="bg-slate-700 text-white font-semibold py-2 px-6 rounded-lg hover:bg-slate-600 transition-colors"
              >
                Analyze Another File
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full text-center text-slate-500 mt-12 pb-4">
        <p>Powered by Gemini</p>
      </footer>
    </div>
  );
};

export default App;
