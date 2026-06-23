'use client';

import { ReactNode, useRef } from 'react';
import { toPng } from 'html-to-image';
import { Download, Image as ImageIcon } from 'lucide-react';

interface Props {
  children: ReactNode;
  data: Record<string, unknown>[];
  filename?: string;
}

export default function ChartWrapper({ children, data, filename = 'chart' }: Props) {
  const chartRef = useRef<HTMLDivElement>(null);

  const downloadCSV = () => {
    if (!data || data.length === 0) return;
    const keys = Object.keys(data[0]);
    const csvContent = [
      keys.join(','),
      ...data.map(row => keys.map(k => JSON.stringify(row[k] ?? '')).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadPNG = async () => {
    if (!chartRef.current) return;
    try {
      const url = await toPng(chartRef.current, { backgroundColor: '#0f172a', cacheBust: true });
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}.png`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Failed to export PNG:', error);
    }
  };

  return (
    <div className="relative group bg-slate-900/60 border border-slate-700/50 rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.3)] hover:shadow-[0_12px_40px_rgba(16,185,129,0.15)] mt-2 backdrop-blur-xl transition-all duration-500 hover:border-emerald-500/30">
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl pointer-events-none" />
      <div className="absolute top-4 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-[-10px] group-hover:translate-y-0">
        <button
          onClick={downloadCSV}
          className="p-2.5 bg-slate-800/80 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 rounded-xl shadow-lg border border-slate-700/50 hover:border-emerald-500/40 backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95"
          title="Download CSV"
        >
          <Download className="w-4 h-4" />
        </button>
        <button
          onClick={downloadPNG}
          className="p-2.5 bg-slate-800/80 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 rounded-xl shadow-lg border border-slate-700/50 hover:border-emerald-500/40 backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95"
          title="Export PNG"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
      </div>
      <div ref={chartRef} className="pt-2 rounded-xl bg-transparent overflow-hidden">
        {children}
      </div>
    </div>
  );
}
