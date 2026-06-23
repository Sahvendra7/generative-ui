'use client';

import { useChat } from '@ai-sdk/react';
import { UIMessage } from 'ai';
import { useState, useRef, useEffect, useCallback } from 'react';
import ChatMessage from '@/components/ChatMessage';
import { Send, Hexagon, BarChart3, TrendingUp, PieChart, Activity, Trash2, BrainCircuit } from 'lucide-react';

const SUGGESTIONS = [
  { text: 'Show revenue by product', icon: <BarChart3 className="w-4 h-4" /> },
  { text: 'Show monthly trend', icon: <TrendingUp className="w-4 h-4" /> },
  { text: 'Revenue by region', icon: <PieChart className="w-4 h-4" /> },
  { text: 'Compare customer tiers', icon: <Activity className="w-4 h-4" /> },
];

export default function ChatClient({ initialMessages, sessionId }: { initialMessages: UIMessage[], sessionId: string }) {
  const [generateInsights, setGenerateInsights] = useState(false);
  const generateInsightsRef = useRef(false);
  
  useEffect(() => {
    generateInsightsRef.current = generateInsights;
  }, [generateInsights]);

  const { messages, setMessages, sendMessage, status, error } = useChat({ 
    id: sessionId,
    messages: initialMessages,
    onError: (err) => console.log('USECHAT ERROR:', err)
  });
  
  if (error) {
     console.log('USECHAT HAS ERROR STATE:', error);
  }
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastMessagesLength = useRef(0);

  const isLoading = status === 'streaming' || status === 'submitted';
  const isLoadingRef = useRef(isLoading);
  
  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);


  // Save history on changes
  useEffect(() => {
    if (messages.length === 0) return;

    let shouldSave = false;
    
    // Save when stream finishes
    if (status === 'ready') shouldSave = true;
    
    // Save when new messages are added (e.g. user sends question, or assistant starts replying)
    if (messages.length > lastMessagesLength.current) {
      shouldSave = true;
    }
    
    lastMessagesLength.current = messages.length;

    if (shouldSave) {
      fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: sessionId, messages })
      }).catch(console.error);
    }
  }, [status, messages, sessionId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: generateInsights ? `[INSIGHTS_ON] ${input}` : input });
    setInput('');
  };

  const handleSuggestion = (suggestion: string) => {
    if (isLoading) return;
    sendMessage({ text: generateInsights ? `[INSIGHTS_ON] ${suggestion}` : suggestion });
  };

  const handleAppend = useCallback((msg: { text: string }) => {
    if (isLoadingRef.current) return;
    sendMessage({ text: generateInsightsRef.current ? `[INSIGHTS_ON] ${msg.text}` : msg.text });
  }, [sendMessage]);

  const handleClearHistory = async () => {
    // Optimistically clear UI immediately
    setMessages([]);
    lastMessagesLength.current = 0;
    
    try {
      await fetch(`/api/history?id=${sessionId}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 relative flex flex-col font-sans selection:bg-emerald-500/30 overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-900/20 via-slate-950 to-slate-950 pointer-events-none" />
      
      {/* Premium Header */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-2xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)] backdrop-blur-xl group overflow-hidden">
            <div className="absolute inset-0 bg-emerald-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <Hexagon className="text-emerald-400 w-5 h-5 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] relative z-10" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-zinc-100 font-heading tracking-tight">SalesData AI</h1>
            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Generative Analytics</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-400 hover:text-slate-100 bg-slate-900/50 hover:bg-slate-800/80 border border-white/5 hover:border-white/10 rounded-lg transition-all duration-300 backdrop-blur-md"
            title="Clear chat history"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        )}
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-12 flex flex-col gap-8 overflow-y-auto z-10">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center flex-1 gap-10 mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-bold font-heading text-slate-100 tracking-tight">
                Unlock insights with <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-300 via-teal-400 to-emerald-500 drop-shadow-[0_0_15px_rgba(52,211,153,0.3)]">Generative AI</span>
              </h2>
              <p className="text-zinc-400 text-lg max-w-xl mx-auto">
                Ask any question about your sales data and instantly receive interactive, AI-generated visualizations.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestion(s.text)}
                  className="group flex items-center gap-4 bg-slate-900/40 hover:bg-slate-800/80 border border-white/5 hover:border-emerald-500/50 text-slate-300 px-5 py-4 rounded-2xl transition-all duration-300 text-left backdrop-blur-md hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(16,185,129,0.15)] relative overflow-hidden"
                >
                  <div className="p-2 rounded-lg bg-slate-800/80 group-hover:bg-emerald-500/20 group-hover:text-emerald-400 transition-colors border border-white/5 group-hover:border-emerald-500/20">
                    {s.icon}
                  </div>
                  <span className="font-medium text-sm group-hover:text-slate-100 transition-colors">{s.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m: UIMessage) => (
          <ChatMessage key={m.id} message={m} append={handleAppend} />
        ))}

        {isLoading && (
          <div className="flex items-center gap-3 animate-in fade-in duration-300 text-slate-400 py-4">
            <Hexagon className="w-5 h-5 animate-pulse text-emerald-400" />
            <span className="text-sm font-medium tracking-wide">Generating insights...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <div className="sticky bottom-0 z-20 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent pt-12 pb-8 px-6 pointer-events-none">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative pointer-events-auto">
          <div className="flex flex-col gap-3">
            <div className="flex justify-end px-2">
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer hover:text-slate-200 transition-colors drop-shadow-md">
                <BrainCircuit className="w-3 h-3" />
                <span className="font-medium tracking-wide uppercase">AI Insights</span>
                <div className={`w-7 h-4 rounded-full transition-colors relative ml-1 shadow-inner ${generateInsights ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                  <div className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${generateInsights ? 'translate-x-3' : 'translate-x-0'}`} />
                </div>
                <input 
                  type="checkbox" 
                  className="sr-only" 
                  checked={generateInsights} 
                  onChange={(e) => setGenerateInsights(e.target.checked)} 
                />
              </label>
            </div>
            <div className="group relative flex items-center bg-slate-900/80 backdrop-blur-3xl border border-white/10 focus-within:border-emerald-500/60 focus-within:ring-4 focus-within:ring-emerald-500/10 rounded-full shadow-[0_8px_40px_rgba(0,0,0,0.4)] transition-all duration-500">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question to generate a chart..."
                className="flex-1 bg-transparent px-6 py-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-0 rounded-l-full text-base"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="m-2 relative overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white p-3 rounded-full transition-all disabled:opacity-50 disabled:hover:from-emerald-500 disabled:hover:to-teal-600 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] hover:scale-105 active:scale-95"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}