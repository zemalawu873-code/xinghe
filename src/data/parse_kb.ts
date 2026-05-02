import fs from 'fs';
import path from 'path';
import { kbText1 } from './raw_knowledge_1';

const lines = kbText1.split('\n').filter(l => l.trim() !== '');
const results = [];
let currentQuestion = '';
let currentAnswer = [];
let id = 1;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  const match = line.match(/^(\d+)[.、]\s*(.*)$/);
  
  if (match) {
    if (currentQuestion !== '') {
      results.push({
        id: id++,
        question: currentQuestion,
        answer: currentAnswer.join('\n'),
        category: '综合政策'
      });
    }
    currentQuestion = match[2];
    currentAnswer = [];
  } else {
    currentAnswer.push(line);
  }
}

if (currentQuestion !== '') {
  results.push({
    id: id++,
    question: currentQuestion,
    answer: currentAnswer.join('\n'),
    category: '综合政策'
  });
}

const outPath = path.join(process.cwd(), 'src/data/knowledge.json');
fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8');
console.log('Successfully written ' + results.length + ' knowledge items to knowledge.json');
