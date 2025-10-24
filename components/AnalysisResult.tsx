
import React from 'react';
import type { AnalysisData } from '../types';
import { ResultCard } from './ResultCard';
import { AccentIcon, WpmIcon, PhoneticsIcon } from './icons';

interface AnalysisResultProps {
  data: AnalysisData;
  fileName: string;
}

// A simple markdown-to-html renderer
const MarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    const html = text
        .replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold text-indigo-300 mt-4 mb-2">$1</h3>')
        .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold text-indigo-300 mt-6 mb-3">$1</h2>')
        .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-indigo-300 mt-8 mb-4">$1</h1>')
        .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
        .replace(/\*(.*)\*/gim, '<em>$1</em>')
        .replace(/^- (.*$)/gim, '<li class="ml-4 list-disc">$1</li>')
        .replace(/\n/g, '<br />');

    return <div className="prose prose-invert prose-sm sm:prose-base max-w-none" dangerouslySetInnerHTML={{ __html: html }} />;
};


export const AnalysisResult: React.FC<AnalysisResultProps> = ({ data, fileName }) => {
  return (
    <div className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-6 sm:p-8 shadow-2xl backdrop-blur-sm animate-fade-in">
      <h2 className="text-2xl font-bold text-white mb-1">Analysis Complete</h2>
      <p className="text-slate-400 mb-6">Results for <span className="font-medium text-indigo-400">{fileName}</span></p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <ResultCard title="Accent Category" icon={<AccentIcon />}>
            <p className="text-4xl font-bold text-white">{data.accent}</p>
            <p className="text-sm text-slate-400 mt-1">Primary detected accent</p>
        </ResultCard>
        <ResultCard title="Speaking Rate" icon={<WpmIcon />}>
            <p className="text-4xl font-bold text-white">{data.wordsPerMinute} <span className="text-2xl font-medium text-slate-400">WPM</span></p>
            <p className="text-sm text-slate-400 mt-1">Words Per Minute</p>
        </ResultCard>
      </div>

      <ResultCard title="Phonetic Analysis" icon={<PhoneticsIcon />}>
        <div className="text-slate-300 space-y-4">
            <MarkdownRenderer text={data.phoneticAnalysis} />
        </div>
      </ResultCard>
    </div>
  );
};
