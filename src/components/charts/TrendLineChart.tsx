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
      <h3 className="text-slate-200 font-semibold text-lg mb-6 tracking-wide">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenueLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="5%" stopColor="#c084fc" stopOpacity={1}/>
              <stop offset="95%" stopColor="#818cf8" stopOpacity={1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${(value/1000)}k`} />
          <Tooltip 
            formatter={(value) => [`$${(value ?? 0).toLocaleString()}`, 'Revenue']}
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
            itemStyle={{ color: '#c084fc' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="url(#colorRevenueLine)"
            strokeWidth={3}
            dot={{ r: 4, fill: '#0f172a', stroke: '#c084fc', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#c084fc', stroke: '#0f172a' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}