'use client';

import {
  PieChart, Pie, Tooltip, Cell,
  ResponsiveContainer, Legend
} from 'recharts';

interface Props {
  data: { name: string; value: number }[];
  title: string;
  onDrillDown?: (name: string) => void;
}

const COLORS = ['#818cf8', '#c084fc', '#f472b6', '#38bdf8', '#34d399', '#fbbf24'];

export default function CategoryPieChart({ data, title, onDrillDown }: Props) {
  return (
    <div className="w-full">
      <h3 className="text-slate-200 font-semibold text-lg mb-6 tracking-wide">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
            label={({ name, percent }) =>
              `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
            }
            labelLine={{ stroke: '#475569' }}
            onClick={(data) => data?.name && onDrillDown && onDrillDown(data.name)}
            cursor={onDrillDown ? 'pointer' : 'default'}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value) => [`$${Number(value ?? 0).toLocaleString()}`, 'Revenue']} 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}