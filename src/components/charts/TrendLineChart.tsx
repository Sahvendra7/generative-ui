'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface Props {
  data: { name: string; revenue: number }[];
  title: string;
}

export default function TrendLineChart({ data, title }: Props) {
  return (
    <div className="w-full">
      <h3 className="text-slate-100 text-shadow-sm font-semibold text-lg mb-6 tracking-wide">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#a1a1aa', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${(value/1000)}k`} />
          <Tooltip 
            formatter={(value) => [`$${(value ?? 0).toLocaleString()}`, 'Revenue']}
            contentStyle={{ backgroundColor: 'rgba(2, 6, 23, 0.7)', backdropFilter: 'blur(12px)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)' }}
            itemStyle={{ color: '#34d399', fontWeight: 600 }}
           cursor={{ stroke: 'rgba(16, 185, 129, 0.2)', strokeWidth: 2, strokeDasharray: '4 4' }} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Line
            filter="url(#glow)"
            type="monotone"
            dataKey="revenue"
            stroke="#10b981"
            strokeWidth={3}
            dot={{ r: 4, fill: '#09090b', stroke: '#10b981', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#10b981', stroke: '#09090b' }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}