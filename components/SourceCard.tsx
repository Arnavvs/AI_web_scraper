import React from 'react';
import { Source } from '../types';

interface SourceCardProps {
  source: Source;
  index: number;
}

export const SourceCard: React.FC<SourceCardProps> = ({ source, index }) => {
  return (
    <a 
      href={source.uri} 
      target="_blank" 
      rel="noopener noreferrer"
      className="flex items-center space-x-2 bg-slate-800/50 border border-slate-700 hover:border-blue-500/50 hover:bg-slate-800 transition-all rounded-lg p-2 max-w-[240px] flex-shrink-0 group"
    >
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-xs font-mono text-slate-400 group-hover:text-blue-400 group-hover:bg-slate-900 border border-slate-600">
        {index + 1}
      </div>
      <div className="overflow-hidden">
        <p className="text-xs font-medium text-slate-300 truncate group-hover:text-white">
          {source.title}
        </p>
        <p className="text-[10px] text-slate-500 truncate font-mono">
          {new URL(source.uri).hostname}
        </p>
      </div>
    </a>
  );
};