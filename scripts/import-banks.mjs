import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/Users/yongf/.gemini/antigravity/scratch/shangan-action';
const outDir = path.join(root, 'public/banks');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(root, 'public/assets/operators'), { recursive: true });
fs.mkdirSync(path.join(root, 'public/assets/backgrounds'), { recursive: true });
fs.mkdirSync(path.join(root, 'public/assets/loot'), { recursive: true });

const sources = [
  { id: 'logic_filling', name: '逻辑填空', shortName: '逻辑填空', operatorId: 'op-01', file: 'd:/F盘备份/桌面/7.31修正抖音直播/横屏+竖屏/题库/逻辑填空600题_抖音直播安全版.json' },
  { id: 'analogy_reasoning', name: '类比推理', shortName: '类比推理', operatorId: 'op-02', file: 'd:/F盘备份/桌面/7.31修正抖音直播/横屏+竖屏/题库/类比推理_抖音直播安全版.json' },
  { id: 'common_sense', name: '常识判断', shortName: '常识判断', operatorId: 'op-03', file: 'd:/F盘备份/桌面/7.31修正抖音直播/横屏+竖屏/题库/常识判断_抖音直播安全题库.json' },
  { id: 'law_sense', name: '法律常识', shortName: '法律常识', operatorId: 'op-03', file: 'd:/F盘备份/桌面/7.31修正抖音直播/横屏+竖屏/题库/法律常识_抖音直播安全版.json' },
  { id: 'tech_sense', name: '科技常识', shortName: '科技常识', operatorId: 'op-04', file: 'd:/F盘备份/桌面/7.31修正抖音直播/横屏+竖屏/题库/科技常识_抖音直播安全版.json' },
  { id: 'humanities_sense', name: '人文常识', shortName: '人文常识', operatorId: 'op-05', file: 'd:/F盘备份/桌面/7.31修正抖音直播/横屏+竖屏/题库/人文常识_抖音直播安全版.json' },
  { id: 'community_worker', name: '社区工作者', shortName: '社区实务', operatorId: 'op-06', file: 'd:/F盘备份/桌面/7.31修正抖音直播/横屏+竖屏/题库/社区工作者_抖音直播安全版.json' },
  { id: 'preschool_edu', name: '学前教育', shortName: '学前教育', operatorId: 'op-06', file: 'd:/F盘备份/桌面/7.31修正抖音直播/横屏+竖屏/题库/学前教育_抖音直播安全版.json' }
];

const manifest = [];
for (const src of sources) {
  const raw = JSON.parse(fs.readFileSync(src.file, 'utf8'));
  const cleaned = raw
    .filter((q) => q && q.question && q.A && q.B && q.answer)
    .map((q, idx) => ({
      id: `${src.id}_${idx + 1}`,
      bankId: src.id,
      bankName: src.name,
      question: String(q.question)
        .trim()
        .replace(/^\s*(?:\(单选题\)|（单选题）|\d+\s*[.．、])\s*/, '')
        .trim(),
      A: String(q.A || '').trim(),
      B: String(q.B || '').trim(),
      C: String(q.C || '').trim(),
      D: String(q.D || '').trim(),
      answer: String(q.answer).trim().toUpperCase().slice(0, 1),
      explanation: String(q.explanation || '暂无详细解析').trim(),
      sourceNum: q.source_question_number || idx + 1
    }));

  fs.writeFileSync(path.join(outDir, `${src.id}.json`), JSON.stringify(cleaned), 'utf8');
  manifest.push({
    id: src.id,
    name: src.name,
    shortName: src.shortName,
    operatorId: src.operatorId,
    count: cleaned.length,
    file: `/banks/${src.id}.json`
  });
}

fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log('Exported banks:', manifest.map((m) => `${m.name}(${m.count})`).join(', '));
console.log('Total questions:', manifest.reduce((s, m) => s + m.count, 0));
