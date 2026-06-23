import fs from 'fs';
const aiDts = fs.readFileSync('node_modules/ai/dist/index.d.ts', 'utf-8');
const lines = aiDts.split('\n');
const start = lines.findIndex(l => l.includes('state: \'approval-requested\';'));
console.log(lines.slice(start, start + 30).join('\n'));
