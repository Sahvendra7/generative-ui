'use client';

import { UIMessage } from 'ai';
import RevenueBarChart from './charts/RevenueBarChart';
import TrendLineChart from './charts/TrendLineChart';
import CategoryPieChart from './charts/CategoryPieChart';
import ForecastLineChart from './charts/ForecastLineChart';
import ChartWrapper from './ChartWrapper';
import { Sparkles, User } from 'lucide-react';

interface ChartResult {
  type: string;
  title: string;
  data: Record<string, unknown>[];
}

interface Props {
  message: UIMessage;
  append?: (message: { role: 'user', content: string }) => void;
}

export default function ChatMessage({ message, append }: Props) {
  const isUser = message.role === 'user';

  const handleDrillDown = (name: string) => {
    if (append) {
      append({ role: 'user', content: `Show monthly trend for ${name}` });
    }
  };

  return (
    <div className={`flex gap-4 ${isUser ? 'justify-end' : 'justify-start'} mb-6 group animate-in fade-in slide-in-from-bottom-2 duration-500`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-1 shadow-sm">
          <Sparkles className="w-4 h-4 text-indigo-400" />
        </div>
      )}

      <div
        className={`max-w-[85%] ${
          isUser
            ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl rounded-tr-sm px-5 py-3 shadow-md shadow-indigo-500/10'
            : 'w-full'
        }`}
      >
        {message.parts.map((part, index) => {
          if (part.type === 'text') {
            return (
              <p
                key={index}
                className={`leading-relaxed ${
                  isUser ? 'text-white' : 'text-slate-300'
                }`}
              >
                {part.text}
              </p>
            );
          }

          if (part.type.startsWith('tool-')) {
            if (!('output' in part) || !part.output) {
              return (
                <div
                  key={index}
                  className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 mt-2 w-full animate-pulse shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-5 h-5 rounded-full bg-slate-700" />
                    <div className="h-4 bg-slate-800 rounded w-1/3" />
                  </div>
                  <div className="h-[300px] bg-slate-800/50 rounded-xl" />
                </div>
              );
            }

            const result = part.output as ChartResult;

            if (result.type === 'bar') {
              return (
                <ChartWrapper key={index} data={result.data} filename={result.title}>
                  <RevenueBarChart 
                    data={result.data as { name: string; revenue: number }[]} 
                    title={result.title} 
                    onDrillDown={handleDrillDown}
                  />
                </ChartWrapper>
              );
            }

            if (result.type === 'line') {
              return (
                <ChartWrapper key={index} data={result.data} filename={result.title}>
                  <TrendLineChart 
                    data={result.data as { name: string; revenue: number }[]} 
                    title={result.title} 
                  />
                </ChartWrapper>
              );
            }

            if (result.type === 'pie') {
              return (
                <ChartWrapper key={index} data={result.data} filename={result.title}>
                  <CategoryPieChart 
                    data={result.data as { name: string; value: number }[]} 
                    title={result.title} 
                    onDrillDown={handleDrillDown}
                  />
                </ChartWrapper>
              );
            }

            if (result.type === 'forecast') {
              return (
                <ChartWrapper key={index} data={result.data} filename={result.title}>
                  <ForecastLineChart 
                    data={result.data as { name: string; actual?: number; forecast?: number }[]} 
                    title={result.title} 
                  />
                </ChartWrapper>
              );
            }
          }

          return null;
        })}
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 mt-1 shadow-sm">
          <User className="w-4 h-4 text-slate-400" />
        </div>
      )}
    </div>
  );
}