
import React from 'react';

interface ResultCardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

export const ResultCard: React.FC<ResultCardProps> = ({ title, icon, children }) => {
  return (
    <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
      <div className="flex items-center gap-3 mb-4">
        <div className="text-indigo-400">{icon}</div>
        <h3 className="text-lg font-semibold text-slate-200">{title}</h3>
      </div>
      <div>{children}</div>
    </div>
  );
};
