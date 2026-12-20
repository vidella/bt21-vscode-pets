// Checks sayings.json. Run: node scripts/validate-sayings.js
const fs = require('fs');
const path = require('path');

const members = ['RM', 'Jin', 'Suga', 'J-Hope', 'Jimin', 'V', 'Jungkook', 'BTS'];
const file = path.join(__dirname, '..', 'sayings.json');
const problems = [];
let data;

try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (e) {
  console.error('sayings.json is not valid JSON: ' + e.message);
  process.exit(1);
}

const seen = new Set();

for (const [key, list] of Object.entries(data)) {
  if (key.startsWith('_')) continue;
  if (!members.includes(key)) { problems.push('Unknown member "' + key + '". Use one of: ' + members.join(', ')); continue; }
  if (!Array.isArray(list)) { problems.push(key + ' must be a list'); continue; }
  list.forEach((item, i) => {
    const text = typeof item === 'string' ? item : item && item.text;
    const where = key + ' #' + (i + 1);
    if (!text || typeof text !== 'string') { problems.push(where + ': missing "text"'); return; }
    if (text.length > 80) problems.push(where + ': longer than 80 characters');
    if (/[<>]/.test(text)) problems.push(where + ': please avoid < and >');
    const norm = key + '|' + text.trim().toLowerCase();
    if (seen.has(norm)) problems.push(where + ': duplicate');
    seen.add(norm);
    if (typeof item === 'object' && !item.source) problems.push(where + ': please add a "source" (interview, speech, Weverse, ...)');
  });
}

if (problems.length) {
  console.error('Please fix:\n  - ' + problems.join('\n  - '));
  process.exit(1);
}
console.log('sayings.json looks good.');
