const fs = require('fs');

// 1. Remove Debug from ChatMessage.tsx
let chatMsg = fs.readFileSync('src/components/ChatMessage.tsx', 'utf8');
chatMsg = chatMsg.replace(/<details.*?<\/details>/gs, '');
fs.writeFileSync('src/components/ChatMessage.tsx', chatMsg);

// 2. Fix Pie Chart Colors (More contrast, less similar)
let pieChart = fs.readFileSync('src/components/charts/CategoryPieChart.tsx', 'utf8');
// The user says the current pie chart colors are too similar. The current is ['#10b981', '#14b8a6', '#0ea5e9', '#059669', '#34d399', '#0284c7']
// Let's use a palette that still fits dark mode but is highly distinct:
// Emerald, Bright Sky Blue, Purple/Indigo, Amber/Yellow, Rose/Pink
pieChart = pieChart.replace(
  /const COLORS = \['#10b981'.*?\];/,
  "const COLORS = ['#10b981', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ec4899', '#f43f5e'];"
);
fs.writeFileSync('src/components/charts/CategoryPieChart.tsx', pieChart);

// 3. Fix Tooltip cursor boxes on all charts
const charts = fs.readdirSync('src/components/charts').filter(f => f.endsWith('.tsx'));
for (const file of charts) {
  let content = fs.readFileSync('src/components/charts/' + file, 'utf8');
  
  // Remove any existing cursor prop just in case
  content = content.replace(/cursor={{.*?}}/g, '');
  
  if (file.includes('BarChart')) {
    content = content.replace(/<Tooltip(.*?)\/>/s, `<Tooltip$1 cursor={{ fill: 'rgba(16, 185, 129, 0.1)' }} />`);
  } else if (file.includes('LineChart') || file.includes('AreaChart')) {
    content = content.replace(/<Tooltip(.*?)\/>/s, `<Tooltip$1 cursor={{ stroke: 'rgba(16, 185, 129, 0.2)', strokeWidth: 2, strokeDasharray: '4 4' }} />`);
  }
  
  // For PieChart, no cursor glitch, but the wrapper or chart might have focus highlight outline
  fs.writeFileSync('src/components/charts/' + file, content);
}

// 4. Add global CSS to remove tap highlights
let globals = fs.readFileSync('src/app/globals.css', 'utf8');
if (!globals.includes('-webkit-tap-highlight-color')) {
  globals += `\n\n* {\n  -webkit-tap-highlight-color: transparent;\n}\n\n.recharts-wrapper {\n  outline: none !important;\n}\n`;
  fs.writeFileSync('src/app/globals.css', globals);
}

console.log("Fixes applied successfully.");
