#!/usr/bin/env node
// Lint Markdown docs against the tech-doc-style rules.
// HARD findings exit 1. Soft findings are advice.
// Usage: node lint.mjs [--type readme|usage|doc] <file> ...
import { readFileSync, realpathSync } from 'node:fs';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';

// Word limits per type, code blocks excluded.
export const LIMITS = { readme: 300, usage: 500, doc: null };
const MAX_SENTENCE = 30;
const NOISE = [
  [/\(read[- ]only\)/i, '"(read-only)" source note'],
  [/\bagainst (the )?live (systems?|state|infrastructure|platform)\b/i, '"against live" source note'],
  [/^Sources?:\s/, '"Source:" line'],
  [/\b(re-?)?read (on )?\d{1,2} [A-Z][a-z]{2,8}( \d{4})?\b/, '"read <date>" note'],
  [/co-authored-by|ai-generated|\u{1F916}|\b(generated|drafted|written|reviewed|produced) (by|with) (an? )?(ai|llm|language model|claude|chatgpt|copilot|gemini)\b/iu, 'AI label'],
];
const HEDGES = /\b(may|might|could|likely|possibly|probably|perhaps|appears to|it seems|seems to)\b/g;
const FILLER = /\b(crucial|pivotal|robust|seamless(ly)?|leverag(e|es|ed|ing)|comprehensive|ensur(e|es|ed|ing)|enhanc(e|es|ed|ing)|foster(s|ed|ing)?|underscor(e|es|ed|ing)|delv(e|es|ed|ing)|notably|additionally|furthermore|moreover|essential|various|overall|facilitat(e|es|ed|ing)|empower(s|ed|ing)?|utili[sz](e|es|ed|ing)|streamlin(e|es|ed|ing)|holistic|landscape|simply|serves as|stands as|in short|it'?s important to note|please note|note that|in order to|key (facts|takeaways|points|role))\b/gi;
const BAD_HEADINGS = /^(overview|summary|key facts|at a glance|worth knowing|good to know|more detail|in short)$/i;
const BLAME = /\b(without (an? )?approval|by mistake|mistakenly|forgot to|should have (been|checked|known)|human error|lessons? learned)\b/i;
const FENCE = /^ *(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ *\1.*$/gm;

const words = s => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’./:_-]*/gu) ?? []).length;
const quote = s => '"' + s.slice(0, 60) + (s.length > 60 ? '…' : '') + '"';

// Split Markdown into blocks. `text` has inline code masked, so rules skip it.
function parse(src) {
  src = src.replace(/^---\n[\s\S]*?\n---\n/, '').replace(FENCE, '').replace(/<!--[\s\S]*?-->/g, '');
  const out = [];
  let open = null;
  const add = (kind, raw) => { out.push(open = { kind, raw }); };
  for (const line of src.split('\n')) {
    const t = line.trim().replace(/^>\s?/, '');
    let m;
    if (!t) open = null;
    else if ((m = /^#{1,6}\s+(.*)$/.exec(t))) { add('heading', m[1]); open = null; }
    else if (/^\|.*\|$/.test(t)) {
      if (!/^[\s|:-]+$/.test(t)) for (const c of t.slice(1, -1).split(/(?<!\\)\|/)) if (c.trim()) add('cell', c.trim());
      open = null;
    }
    else if ((m = /^(?:[-*+]|\d+[.)])\s+(.*)$/.exec(t))) add('item', m[1]);
    else if (open) open.raw += ' ' + t;
    else add('para', t);
  }
  for (const b of out) {
    const plain = b.raw.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*|__/g, '');
    b.words = words(plain);
    b.text = plain.replace(/`[^`]*`/g, '§');
  }
  return out;
}

export function lint(src, { type, file = '' } = {}) {
  src = src.replace(/\r\n/g, '\n');
  if (/<!--\s*lint:off\s*-->/.test(src.replace(FENCE, '').replace(/`[^`\n]*`/g, ''))) return { skipped: true, hard: [], soft: [] };
  const blocks = parse(src);
  const first = blocks.find(b => b.kind !== 'heading');
  type ??= /^readme\.md$/i.test(basename(file)) ? 'readme' : /^use this when\b/i.test(first?.text ?? '') ? 'usage' : 'doc';
  const hard = [], soft = [];
  const H = (rule, msg) => hard.push({ rule, msg }), S = (rule, msg) => soft.push({ rule, msg });

  for (const b of blocks) {
    if (b.text.includes('—')) H('em-dash', quote(b.text));
    if (/\bTO VERIFY\b/.test(b.text)) H('to-verify', quote(b.text));
    for (const [re, label] of NOISE) if (re.test(b.text)) H('noise', label + ' in ' + quote(b.text));
    const m = /^\*\*([^*]{1,80})\*\*(.*)$/.exec(b.raw);
    if (m && b.kind !== 'heading' && (/[:.]$/.test(m[1]) || /^\s*:/.test(m[2])) && /\w/.test(m[2])) H('bold-label', quote(b.text));
    if (b.kind === 'heading' && BAD_HEADINGS.test(b.text)) S('heading', quote(b.text) + ' does not name its content');
    if (BLAME.test(b.text)) S('blame', quote(b.text));
    if (b.kind === 'para' || b.kind === 'item')
      for (const s of b.text.split(/(?<=[.!?])\s+(?=[\p{Lu}"“(])/u)) if (words(s) > MAX_SENTENCE) S('long-sentence', quote(s));
  }
  for (const [rule, re] of [['hedge', HEDGES], ['filler', FILLER]]) {
    const hits = new Set(blocks.flatMap(b => b.text.match(re) ?? []).map(w => w.toLowerCase()));
    if (hits.size) S(rule, [...hits].join(', '));
  }
  const total = blocks.reduce((n, b) => n + b.words, 0), limit = LIMITS[type];
  if (limit && total > limit) S('words', total + ' words, the limit for ' + type + ' is ' + limit);
  if (type === 'readme') {
    if (blocks.find((b, i) => i > 0 || b.kind !== 'heading')?.kind !== 'para') S('shape', 'open with a sentence on what the project does');
    if (!src.match(FENCE)) S('shape', 'no command block to get started with');
  }
  if (type === 'usage' && !/^use this when\b/i.test(first?.text ?? '')) S('shape', 'open with "Use this when"');
  return { type, words: total, limit, hard, soft };
}

function main(args) {
  let type;
  const files = [];
  while (args.length) {
    const a = args.shift();
    if (a === '--type') type = args.shift() ?? '';
    else files.push(a);
  }
  if (!files.length || files.some(f => f.startsWith('--')) || (type !== undefined && !Object.hasOwn(LIMITS, type))) {
    console.error('usage: lint.mjs [--type ' + Object.keys(LIMITS).join('|') + '] <file> ...');
    return 2;
  }
  let failed = 0;
  for (const file of files) {
    const r = lint(readFileSync(file, 'utf8'), { type, file });
    if (r.skipped) { console.log(file + ' [skipped: lint:off]'); continue; }
    console.log(`${file} [${r.type}, ${r.words} words${r.limit ? ' of ' + r.limit : ''}]${r.hard.length + r.soft.length ? '' : ' ok'}`);
    for (const h of r.hard) console.log('  HARD ' + h.rule + ': ' + h.msg);
    for (const s of r.soft) console.log('  soft ' + s.rule + ': ' + s.msg);
    if (r.hard.length) failed = 1;
  }
  return failed;
}

// realpath, because the skill folder is often a symlink.
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exitCode = main(process.argv.slice(2));
