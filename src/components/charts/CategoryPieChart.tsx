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

const COLORS = [
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#3b82f6', // Blue
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#06b6d4', // Cyan
  '#ef4444', // Red
  '#84cc16'  // Lime
];

export default function CategoryPieChart({ data, title, onDrillDown }: Props) {
  const mappedData = data.map(item => {
    // Dynamically find a numeric value
    const val = item.value ?? (item as any).revenue ?? (item as any).sales ?? 
      Object.values(item).find(v => typeof v === 'number');
      
    // Dynamically find a string name
    const n = item.name ?? (item as any).region ?? (item as any).category ?? 
      Object.values(item).find(v => typeof v === 'string');
      
    return { name: String(n || 'Unknown'), value: Number(val || 0) };
  });

  return (
    <div className="w-full">
      <h3 className="text-slate-100 text-shadow-sm font-semibold text-lg mb-6 tracking-wide">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <Pie
            data={mappedData}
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
            labelLine={{ stroke: '#52525b' }}
            onClick={(data) => data?.name && onDrillDown && onDrillDown(data.name)}
            cursor={onDrillDown ? 'pointer' : 'default'}
          >
            {mappedData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value) => [`$${Number(value ?? 0).toLocaleString()}`, 'Revenue']} 
            contentStyle={{ backgroundColor: 'rgba(2, 6, 23, 0.7)', backdropFilter: 'blur(12px)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}