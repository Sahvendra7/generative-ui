'use client';

import { UIMessage } from 'ai';
import RevenueBarChart from './charts/RevenueBarChart';
import TrendLineChart from './charts/TrendLineChart';
import CategoryPieChart from './charts/CategoryPieChart';
import ForecastLineChart from './charts/ForecastLineChart';
import StackedAreaChart from './charts/StackedAreaChart';
import ChartWrapper from './ChartWrapper';
import { Sparkles, User } from 'lucide-react';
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
                  className="text-2xl md:text-3xl font-semibold text-slate-100 font-heading tracking-tight mb-2 border-b border-white/10 pb-6"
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
                  className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 mt-2 w-full animate-pulse shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-5 h-5 rounded-full bg-slate-800" />
                    <div className="h-4 bg-slate-800 rounded w-1/3" />
                  </div>
                  <div className="h-[300px] bg-slate-800/50 rounded-xl" />
                </div>
              );
            }

            const result = part.output as ChartResult;

            const insightsUi = result.insights && result.insights.length > 0 ? (
              <div className="mt-3 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
                {result.insights.map((insight: string, i: number) => (
                  <div key={i} className="flex items-start gap-3 bg-emerald-950/20 p-4 rounded-xl border border-emerald-500/20 shadow-lg shadow-emerald-900/10 backdrop-blur-xl">
                    <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="leading-relaxed text-[15px] text-emerald-50 drop-shadow-sm">{insight}</p>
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