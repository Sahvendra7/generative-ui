'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface Props {
  data: { name: string; actual?: number; forecast?: number }[];
  title: string;
}

export default function ForecastLineChart({ data, title }: Props) {
  return (
    <div className="w-full">
      <h3 className="text-slate-200 font-semibold text-lg mb-6 tracking-wide">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis 
            dataKey="name" 
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
            axisLine={false} 
            tickLine={false} 
            dy={10}
          />
          <YAxis 
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
            axisLine={false} 
            tickLine={false} 
            tickFormatter={(value) => `$${(value/1000)}k`}
            dx={-10}
          />
          <Tooltip 
            formatter={(value) => [`$${Number(value ?? 0).toLocaleString()}`, 'Revenue']}
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Line 
            type="monotone" 
            name="Actual Revenue"
            dataKey="actual" 
            stroke="#818cf8" 
            strokeWidth={3}
            dot={{ fill: '#818cf8', r: 4 }}
            activeDot={{ r: 6, fill: '#4f46e5' }}
            connectNulls
          />
          <Line 
            type="monotone" 
            name="Forecasted Revenue"
            dataKey="forecast" 
            stroke="#c084fc" 
            strokeWidth={3}
            strokeDasharray="5 5"
            dot={{ fill: '#c084fc', r: 4 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
