const text = `Here are some insights:
* Top performer is X
- Another point
• Third point
Just some extra text`;
const lines = text.split('\n')
  .map(l => l.trim())
  .filter(l => l.length > 0 && /^[•\-\*]\s/.test(l))
  .map(l => l.replace(/^[•\-\*]\s*/, ''));
console.log("Filtered:", lines);
