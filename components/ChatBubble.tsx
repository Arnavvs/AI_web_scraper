import React from 'react';
import { Message } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { SourceCard } from './SourceCard';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isModel = message.role === 'model';

  return (
    <div className={`flex w-full mb-8 ${isModel ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex flex-col max-w-4xl w-full ${isModel ? 'items-start' : 'items-end'}`}>
        
        {/* Header (Role Name) */}
        <div className="flex items-center space-x-2 mb-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center border shadow-lg ${
            isModel 
              ? 'bg-gradient-to-br from-indigo-500 to-purple-600 border-indigo-400' 
              : 'bg-slate-700 border-slate-600'
          }`}>
            {isModel ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            )}
          </div>
          <span className="text-sm font-semibold text-slate-400">
            {isModel ? 'Nexus Agent' : 'You'}
          </span>
        </div>

        {/* Content Bubble */}
        <div className={`relative px-6 py-5 rounded-2xl shadow-xl backdrop-blur-sm border ${
          isModel 
            ? 'bg-slate-800/80 border-slate-700/50 text-slate-200 rounded-tl-none' 
            : 'bg-blue-600 border-blue-500 text-white rounded-tr-none'
        }`}>
          <MarkdownRenderer content={message.content} />
        </div>

        {/* Sources Section (Only for Model) */}
        {isModel && message.sources && message.sources.length > 0 && (
          <div className="mt-3 ml-2 w-full animate-fadeIn">
            <div className="flex items-center space-x-2 text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              <span>Sources Scraped</span>
            </div>
            <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              {message.sources.map((source, idx) => (
                <SourceCard key={idx} source={source} index={idx} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};