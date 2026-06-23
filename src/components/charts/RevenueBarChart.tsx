'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface Props {
  data: { name: string; revenue: number }[];
  title: string;
  onDrillDown?: (name: string) => void;
}

export default function RevenueBarChart({ data, title, onDrillDown }: Props) {
  return (
    <div className="w-full">
      <h3 className="text-slate-100 text-shadow-sm font-semibold text-lg mb-6 tracking-wide">{title}</h3>
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
          <defs>
            <linearGradient id="colorRevenueBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={1}/>
              <stop offset="95%" stopColor="#0f766e" stopOpacity={0.8}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis 
            dataKey="name" 
            tick={{ fill: '#a1a1aa', fontSize: 12 }} 
            axisLine={false} 
            tickLine={false} 
            interval={0} 
            angle={-45} 
            textAnchor="end"
            height={60}
          />
          <YAxis tick={{ fill: '#a1a1aa', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${(value/1000)}k`} />
          <Tooltip 
            formatter={(value) => [`$${(value ?? 0).toLocaleString()}`, 'Revenue']}
            contentStyle={{ backgroundColor: 'rgba(2, 6, 23, 0.7)', backdropFilter: 'blur(12px)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)' }}
            itemStyle={{ color: '#34d399', fontWeight: 600 }}
           cursor={{ fill: 'rgba(16, 185, 129, 0.1)' }} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Bar 
            dataKey="revenue" 
            fill="url(#colorRevenueBar)" 
            radius={[6, 6, 0, 0]} 
            barSize={40}
            onClick={(data) => data?.name && onDrillDown && onDrillDown(data.name)}
            cursor={onDrillDown ? 'pointer' : 'default'}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}