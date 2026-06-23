const fs = require('fs');
const path = require('path');

const dir = 'src/components/charts';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

const TOOLTIP_REPLACE = `contentStyle={{ backgroundColor: 'rgba(2, 6, 23, 0.7)', backdropFilter: 'blur(12px)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)' }}`;

for (const file of files) {
  const filepath = path.join(dir, file);
  let content = fs.readFileSync(filepath, 'utf8');

  // Replace text-zinc-100 to text-slate-100
  content = content.replace(/text-zinc-100/g, 'text-slate-100 text-shadow-sm');

  // Replace CartesianGrid
  content = content.replace(/stroke="#27272a"/g, 'stroke="rgba(255,255,255,0.05)"');
  
  // Replace tooltips
  content = content.replace(/contentStyle=\{\{[^}]+\}\}/g, TOOLTIP_REPLACE);
  content = content.replace(/itemStyle=\{\{[^}]+\}\}/g, "itemStyle={{ color: '#34d399', fontWeight: 600 }}");

  // Specific file fixes for gradients and fills
  if (file === 'RevenueBarChart.tsx') {
    content = content.replace(/#60a5fa/g, '#34d399');
    content = content.replace(/#2563eb/g, '#0f766e');
  }

  if (file === 'CategoryPieChart.tsx') {
    content = content.replace(/const COLORS = \['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'\];/g, "const COLORS = ['#10b981', '#14b8a6', '#0ea5e9', '#059669', '#3b82f6'];");
    content = content.replace(/stroke="#18181b"/g, 'stroke="#020617"');
    content = content.replace(/fill="#27272a"/g, 'fill="#0f172a"');
  }

  if (file === 'TrendLineChart.tsx') {
    content = content.replace(/#60a5fa/g, '#34d399');
    content = content.replace(/#3b82f6/g, '#10b981');
    content = content.replace(/<Line /g, '<Line filter="url(#glow)" ');
    // Inject glow filter def
    if (!content.includes('<filter id="glow"')) {
      content = content.replace(/<defs>/, '<defs>\n            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">\n              <feGaussianBlur stdDeviation="4" result="blur" />\n              <feComposite in="SourceGraphic" in2="blur" operator="over" />\n            </filter>');
    }
  }

  if (file === 'ForecastLineChart.tsx') {
    content = content.replace(/#3b82f6/g, '#10b981'); // Actual
    content = content.replace(/#8b5cf6/g, '#0ea5e9'); // Forecast
    content = content.replace(/<Line type="monotone" dataKey="actual"/g, '<Line filter="url(#glow)" type="monotone" dataKey="actual"');
    if (!content.includes('<filter id="glow"')) {
      content = content.replace(/<defs>/, '<defs>\n            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">\n              <feGaussianBlur stdDeviation="4" result="blur" />\n              <feComposite in="SourceGraphic" in2="blur" operator="over" />\n            </filter>');
    }
  }

  if (file === 'StackedAreaChart.tsx') {
    content = content.replace(/#3b82f6/g, '#059669');
    content = content.replace(/#8b5cf6/g, '#0ea5e9');
    content = content.replace(/#ec4899/g, '#14b8a6');
    content = content.replace(/#10b981/g, '#3b82f6');
  }

  fs.writeFileSync(filepath, content);
}
