const text = `* Top performer is X
* Another point
- Third point`;
const lines = text.split('\n').map(l => l.trim()).filter(l => l.startsWith('•'));
console.log("Filtered:", lines);
