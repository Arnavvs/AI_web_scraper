import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, AgentState } from './types';
import { generateAgentResponse } from './services/geminiService';
import { ChatBubble } from './components/ChatBubble';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      content: `### Online. \n\nI am Nexus, your autonomous research agent. I can browse the live web, verify vague queries, and synthesize complex information.\n\n**How can I assist you today?**`,
      timestamp: Date.now(),
    }
  ]);
  const [agentState, setAgentState] = useState<AgentState>({
    isProcessing: false,
    currentStep: ''
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, agentState.isProcessing]);

  // Handle Input Auto-resize
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || agentState.isProcessing) return;

    const userMsg: Message = {
      id: uuidv4(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
    
    setAgentState({ isProcessing: true, currentStep: 'Analyzing Request...' });

    try {
      // Simulate "Thinking" steps for UI effect (The real thinking happens in the model, but this adds to the UX)
      setTimeout(() => setAgentState(prev => ({ ...prev, currentStep: 'Navigating & Searching...' })), 1000);

      const response = await generateAgentResponse(messages.concat(userMsg), userMsg.content);

      setAgentState(prev => ({ ...prev, currentStep: 'Synthesizing Data...' }));

      const modelMsg: Message = {
        id: uuidv4(),
        role: 'model',
        content: response.text,
        timestamp: Date.now(),
        sources: response.sources
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: uuidv4(),
        role: 'model',
        content: `**System Alert:** I encountered an error while attempting to access the network. Please verify your API Key and connection.`,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setAgentState({ isProcessing: false, currentStep: '' });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-nexus-900 text-slate-200 overflow-hidden font-sans selection:bg-blue-500/30">
      
      {/* Top Bar */}
      <header className="flex-shrink-0 h-16 border-b border-slate-800 bg-nexus-900/95 backdrop-blur z-10 flex items-center justify-between px-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.5)]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Nexus <span className="text-blue-500">Agent</span>
          </h1>
        </div>
        <div className="text-xs text-slate-500 font-mono border border-slate-800 px-3 py-1 rounded-full">
          MODEL: GEMINI 3.0 PRO
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10 scroll-smooth">
        <div className="max-w-5xl mx-auto flex flex-col justify-end min-h-full pb-4">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}

          {/* Processing State Indicator */}
          {agentState.isProcessing && (
            <div className="flex w-full justify-start mb-8 animate-pulse">
              <div className="flex flex-col max-w-2xl w-full items-start">
                 <div className="flex items-center space-x-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-blue-400 rounded-full typing-dot"></div>
                      <div className="w-1 h-1 bg-blue-400 rounded-full typing-dot"></div>
                      <div className="w-1 h-1 bg-blue-400 rounded-full typing-dot"></div>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-blue-400">{agentState.currentStep}</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-shrink-0 p-4 bg-nexus-900 border-t border-slate-800">
        <div className="max-w-4xl mx-auto">
          <div className="relative group">
            <div className={`absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl opacity-30 group-hover:opacity-60 transition duration-500 blur ${agentState.isProcessing ? 'opacity-0' : ''}`}></div>
            <div className="relative flex items-end gap-2 bg-nexus-800 p-2 rounded-xl border border-slate-700 shadow-2xl">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={agentState.isProcessing}
                placeholder={agentState.isProcessing ? "Agent is working..." : "Ask Nexus to research, scrape, or explain..."}
                className="w-full bg-transparent text-slate-200 placeholder-slate-500 text-sm sm:text-base p-3 focus:outline-none resize-none max-h-48 overflow-y-auto"
                rows={1}
              />
              <button
                onClick={() => handleSubmit()}
                disabled={!input.trim() || agentState.isProcessing}
                className={`p-3 rounded-lg transition-all duration-200 flex-shrink-0 ${
                  input.trim() && !agentState.isProcessing
                    ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/50'
                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
            <div className="mt-2 text-center text-[10px] text-slate-600 font-mono">
              NEXUS AGENT • ACCESSING LIVE WEB DATA
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;