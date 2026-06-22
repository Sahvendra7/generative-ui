'use client';

import { useChat } from '@ai-sdk/react';
import { UIMessage } from 'ai';
import { useState, useRef, useEffect } from 'react';
import ChatMessage from '@/components/ChatMessage';
import { Send, Sparkles, BarChart3, TrendingUp, PieChart, Activity, Trash2 } from 'lucide-react';

const SUGGESTIONS = [
  { text: 'Show revenue by product', icon: <BarChart3 className="w-4 h-4" /> },
  { text: 'Show monthly trend', icon: <TrendingUp className="w-4 h-4" /> },
  { text: 'Revenue by region', icon: <PieChart className="w-4 h-4" /> },
  { text: 'Compare customer tiers', icon: <Activity className="w-4 h-4" /> },
];

export default function ChatClient({ initialMessages }: { initialMessages: UIMessage[] }) {
  const { messages, setMessages, sendMessage, status } = useChat({ 
    id: 'default-session',
    messages: initialMessages,
  });
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastMessagesLength = useRef(0);

  const isLoading = status === 'streaming' || status === 'submitted';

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
        body: JSON.stringify({ id: 'default-session', messages })
      }).catch(console.error);
    }
  }, [status, messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput('');
  };

  const handleSuggestion = (suggestion: string) => {
    sendMessage({ text: suggestion });
  };

  const handleClearHistory = async () => {
    // Optimistically clear UI immediately
    setMessages([]);
    lastMessagesLength.current = 0;
    
    try {
      await fetch('/api/history?id=default-session', { method: 'DELETE' });
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Premium Header */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/60 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400 font-heading tracking-tight">SalesData AI</h1>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Generative Analytics</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-400 hover:text-rose-400 bg-slate-900/50 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 rounded-lg transition-all duration-300"
            title="Clear chat history"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        )}
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 flex flex-col gap-6 overflow-y-auto">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center flex-1 gap-10 mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-bold font-heading text-slate-100 tracking-tight">
                Unlock insights with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Generative AI</span>
              </h2>
              <p className="text-slate-400 text-lg max-w-xl mx-auto">
                Ask any question about your sales data and instantly receive interactive, AI-generated visualizations.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestion(s.text)}
                  className="group flex items-center gap-4 bg-slate-900/50 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 text-slate-300 px-5 py-4 rounded-2xl transition-all duration-300 text-left"
                >
                  <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
                    {s.icon}
                  </div>
                  <span className="font-medium text-sm group-hover:text-slate-100 transition-colors">{s.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m: UIMessage) => (
          <ChatMessage key={m.id} message={m} append={(msg) => sendMessage({ text: msg.content })} />
        ))}

        {isLoading && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-2 shadow-sm">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse delay-150" />
              <span className="w-2 h-2 bg-pink-500 rounded-full animate-pulse delay-300" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <div className="sticky bottom-0 bg-gradient-to-t from-slate-950 via-slate-950 to-transparent pt-6 pb-8 px-4">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-[2rem] blur opacity-25 group-focus-within:opacity-50 transition duration-500"></div>
          <div className="relative flex items-center bg-slate-900 border border-slate-700/50 rounded-full shadow-2xl">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question to generate a chart..."
              className="flex-1 bg-transparent px-6 py-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-0 rounded-l-full text-base"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="m-2 bg-indigo-500 hover:bg-indigo-400 text-white p-3 rounded-full transition-all disabled:opacity-50 disabled:hover:bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/25"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}