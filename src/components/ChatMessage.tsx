'use client';

import { UIMessage } from 'ai';
import RevenueBarChart from './charts/RevenueBarChart';
import TrendLineChart from './charts/TrendLineChart';
import CategoryPieChart from './charts/CategoryPieChart';
import ForecastLineChart from './charts/ForecastLineChart';
import StackedAreaChart from './charts/StackedAreaChart';
import ChartWrapper from './ChartWrapper';
import { Hexagon, User } from 'lucide-react';
import { memo } from 'react';

interface ChartResult {
  type: string;
  title: string;
  data: Record<string, unknown>[];
  insights?: string[];
}

interface Props {
  message: UIMessage;
  append?: (message: { text: string }) => void;
}

export default memo(function ChatMessage({ message, append }: Props) {
  const isUser = message.role === 'user';

  const handleDrillDown = (name: string) => {
    if (append) {
      append({ text: `Show monthly trend for ${name}` });
    }
  };

  return (
    <div className="w-full mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="w-full flex flex-col gap-4">
        {message.parts.map((part, index) => {
          console.log("RENDER PART:", JSON.stringify(part));
          
          if (part.type === 'text') {
            if (isUser) {
              return (
                <h2
                  key={index}
                  className="text-2xl md:text-3xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-400 font-heading tracking-tight mb-2 border-b border-white/10 pb-6 drop-shadow-sm"
                >
                  {part.text.replace('[INSIGHTS_ON] ', '')}
                </h2>
              );
            } else {
              return (
                <div
                  key={index}
                  className="text-slate-300 text-lg leading-relaxed max-w-3xl whitespace-pre-wrap mt-6 first:mt-0"
                >
                  {part.text}
                </div>
              );
            }
          }

          if (part.type.startsWith('tool-')) {
            if (!('output' in part) || !part.output) {
              return (
                <div
                  key={index}
                  className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mt-2 w-full shadow-lg relative overflow-hidden animate-pulse"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]" />
                    <div className="h-4 bg-slate-700/80 rounded w-1/3" />
                  </div>
                  <div className="h-[300px] bg-slate-800/50 rounded-2xl border border-white/5" />
                </div>
              );
            }

            const result = part.output as ChartResult;

            const insightsUi = result.insights && result.insights.length > 0 ? (
              <div className="mt-3 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
                {result.insights.map((insight: string, i: number) => (
                  <div key={i} className="group relative flex items-start gap-3 bg-emerald-950/20 hover:bg-emerald-900/30 p-4 rounded-xl border border-emerald-500/20 hover:border-emerald-500/40 shadow-lg shadow-emerald-900/10 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/5 to-emerald-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none" />
                    <Hexagon className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] relative z-10" />
                    <p className="leading-relaxed text-[15px] text-emerald-50 drop-shadow-sm relative z-10">{insight}</p>
                  </div>
                ))}
              </div>
            ) : null;

            // Fix Recharts path generator NaN issues by deeply coercing all values that might be stringified numbers from Postgres
            const safeData = result.data.map((item: any) => {
              const safeItem = { ...item };
              for (const key in safeItem) {
                if (key !== 'name' && key !== 'region' && key !== 'category' && typeof safeItem[key] === 'string' && !isNaN(Number(safeItem[key]))) {
                  safeItem[key] = Number(safeItem[key]);
                }
              }
              return safeItem;
            });

            if (result.type === 'bar') {
              return (
                <div key={index} className="flex flex-col gap-2 w-full">
                  <ChartWrapper data={safeData} filename={result.title}>
                    <RevenueBarChart 
                      data={safeData as { name: string; revenue: number }[]} 
                      title={result.title} 
                      onDrillDown={handleDrillDown}
                    />
                  </ChartWrapper>
                  {insightsUi}
                  
                </div>
              );
            }

            if (result.type === 'line') {
              return (
                <div key={index} className="flex flex-col gap-2 w-full">
                  <ChartWrapper data={safeData} filename={result.title}>
                    <TrendLineChart 
                      data={safeData as { name: string; revenue: number }[]} 
                      title={result.title} 
                    />
                  </ChartWrapper>
                  {insightsUi}
                  
                </div>
              );
            }

            if (result.type === 'pie') {
              return (
                <div key={index} className="flex flex-col gap-2 w-full">
                  <ChartWrapper data={safeData} filename={result.title}>
                    <CategoryPieChart 
                      data={safeData as { name: string; value: number }[]} 
                      title={result.title} 
                      onDrillDown={handleDrillDown}
                    />
                  </ChartWrapper>
                  {insightsUi}
                  
                </div>
              );
            }

            if (result.type === 'forecast') {
              return (
                <div key={index} className="flex flex-col gap-2 w-full">
                  <ChartWrapper data={safeData} filename={result.title}>
                    <ForecastLineChart 
                      data={safeData as { name: string; actual?: number; forecast?: number }[]} 
                      title={result.title} 
                    />
                  </ChartWrapper>
                  {insightsUi}
                </div>
              );
            }

            if (result.type === 'stacked-area') {
              return (
                <div key={index} className="flex flex-col gap-2 w-full">
                  <ChartWrapper data={safeData} filename={result.title}>
                    <StackedAreaChart 
                      data={safeData as Record<string, any>[]} 
                      title={result.title} 
                    />
                  </ChartWrapper>
                  {insightsUi}
                  
                </div>
              );
            }
          }

          return null;
        })}
      </div>
    </div>
  );
});