// The Asia extension: letters, digits, text tools and dates per script. Called at the end of loadAll().
// Local versions carry a language suffix with an underscore, as in bold_bn, which exports as BoldIcon_bn.
import { LETTERS, DIGITS, slant, els } from './local-glyphs.mjs';

// One entry per script that needs its own drawings. `same` lists languages that share them.
export const LOCALES = {
  ar: { title: 'Arabic', native: 'العربية', letter: 'ar', digits: 'ar', rtl: true, words: 'arabic عربي' },
  fa: { title: 'Farsi', native: 'فارسی', letter: 'fa', digits: 'fa', rtl: true, words: 'farsi persian فارسی', same: ['prs'] },
  ur: { title: 'Urdu', native: 'اردو', letter: 'ur', digits: 'ur', rtl: true, words: 'urdu اردو' },
  bn: { title: 'Bangla', native: 'বাংলা', letter: 'bn', digits: 'bn', words: 'bangla bengali বাংলা', same: ['as'] },
  hi: { title: 'Hindi', native: 'हिन्दी', letter: 'hi', digits: 'hi', words: 'hindi nepali devanagari हिन्दी नेपाली', same: ['ne', 'mr'] },
  th: { title: 'Thai', native: 'ไทย', letter: 'th', digits: 'th', words: 'thai ไทย' },
  ko: { title: 'Korean', native: '한국어', letter: 'ko', words: 'korean hangul 한국어' },
  ja: { title: 'Japanese', native: '日本語', letter: 'ja', digits: 'han', words: 'japanese kana 日本語' },
  tr: { title: 'Turkish', native: 'Türkçe', letter: 'tr', latin: true, words: 'turkish türkçe' },
  zh: { title: 'Chinese', native: '中文', letter: 'zh', digits: 'han', words: 'chinese hanzi 中文' },
};
const DAY = ['M-2.200-3.400H2.200V3.400H-2.200z', 'M-2.200 0H2.200']; // 日, for calendars where 一 would read as a minus
const NUM = 'zero one two three four five six seven eight nine ten'.split(' ');

export function local({ icons, cats, add, at, E, L, letter, M }) {
  const cat = 'local-letters', dig = 'local-digits', text = 'asia-text';
  cats.push({ id: cat, title: 'Local letters', blurb: 'A letter from each script, plain and in the shapes that need one' }, { id: dig, title: 'Local digits', blurb: 'Counters and dates in Bangla, Devanagari, Arabic, Farsi, Urdu, Thai and Han' });
  const same = new Map(); // drawings shared by two languages are kept for both, and marked
  const put = (name, els_, category, lc, tags) => { const key = JSON.stringify(els_); add(name, { tags: [] }, els_, category, 'local', [...tags, ...LOCALES[lc].words.split(' ')]); const i = icons.get(name); i.locale = lc; if (same.has(key)) i.same = same.get(key); else same.set(key, name); };
  const A = (role) => letter('a', role);
  // A letter never fades by halves: plain ones are flat, and in the tools only the marks around the letter fade.
  const pale = (els_) => els_.map((e) => ({ ...e, secondary: true })), flat = (...a) => { put(...a); icons.get(a[0]).flags = ['flat']; };
  for (const [lc, o] of Object.entries(LOCALES)) {
    const g = LETTERS[o.letter], l = (role, x, y, k, d = g) => at(E(els(d, role)), x, y, k);
    const w = { tr: .92, ur: .95, bn: .85, hi: .88, fa: .8, ko: 1.02 }[lc] || 1; // wide letters are set a little smaller
    flat(`letter_${lc}`, l('l', 12, 12, 2.1 * w), cat, lc, ['letter', 'script', 'language', 'font']);
    for (const [c, x, y, k] of [['circle', 12, 12, 1.2], ['square', 12, 12, 1.25], ['file', 12, 14.4, .95], ['book', 12, 9.3, .85], ['message', 12, 10.4, 1]]) put(`${c}-letter_${lc}`, [...(c === 'book' ? M(c).els.slice(0, 2) : M(c).els), ...l('d', x, y, k * w)], cat, lc, ['letter', c, ...({ square: ['input', 'keyboard', 'ime'], book: ['dictionary'], message: ['chat', 'language'], file: ['document', 'subtitle'] }[c] || ['language'])]);
    if (o.latin) { // Turkish software marks bold, italic and underline with K, T and A: kalın, italik, altı çizili.
      const L2 = (k, x, y, z) => at(E(letter(k, 'l')), x, y, z);
      flat(`bold_${lc}`, [...L2('k', 11.4, 12, 2.05), ...L2('k', 12.6, 12, 2.05)], text, lc, ['bold', 'weight', 'format', 'kalın']);
      flat(`italic_${lc}`, E('l p 8,4.5 19.5,4.5; l p 13.75,4.5 9.5,19.5'), text, lc, ['italic', 'slant', 'format', 'italik']);
      put(`underline_${lc}`, [...L2('a', 12, 9.75, 1.85), ...pale(E('l p 4.5,20.5 19.5,20.5'))], text, lc, ['underline', 'format', 'altı', 'çizili']);
      put(`letter-case_${lc}`, [...E('l p 7,8.5 7,19.5; l p 4.25,8.5 9.75,8.5; l p 4.25,19.5 9.75,19.5; b o 7 4.25 1.35'), ...pale(E('l p 16.75,12.25 16.75,19.5'))], text, lc, ['case', 'dotless', 'dotted', 'i', 'ı', 'İ', 'büyük', 'küçük', 'harf']);
      put(`spell-check_${lc}`, [...l('l', 9.5, 9, 1.45), ...pale(E('l p 12,18 14.75,20.75/.4 20.75,14.75'))], text, lc, ['spelling', 'proofread', 'yazım', 'denetimi']);
      put(`input-switch_${lc}`, [...L2('q', 6, 7, 1), ...pale(L2('f', 17.75, 17, 1)), ...pale(E('l p 16.75,3.75 7,20.25'))], text, lc, ['keyboard', 'layout', 'switch', 'q', 'f', 'klavye']);
      continue;
    }
    const s = 1.9 * w;
    flat(`bold_${lc}`, [...l('l', 11.5, 12, s), ...l('l', 12.5, 12, s)], text, lc, ['bold', 'weight', 'format']);
    flat(`italic_${lc}`, l('l', 12, 12, s, g.map((p) => (p[0] === 'o' ? p : slant(p, .3)))), text, lc, ['italic', 'slant', 'format']);
    put(`underline_${lc}`, [...l('l', 12, 9.9, 1.75 * w), ...pale(E('l p 4.5,20.5 19.5,20.5'))], text, lc, ['underline', 'format']);
    put(`strikethrough_${lc}`, [...l('l', 12, 12, s), ...pale(E('g p 2.75,12.75 21.25,12.75'))], text, lc, ['strikethrough', 'format']);
    put(`text-color_${lc}`, [...l('l', 12, 9, 1.65 * w), ...pale(E('b r 3.5 18.5 17 2.75 1'))], text, lc, ['color', 'paint', 'format']);
    put(`text-size_${lc}`, [...l('l', 8, 9.8, 1.5 * w), ...pale(l('l', 18, 16.6, .95 * w))], text, lc, ['size', 'font', 'scale']);
    put(`spell-check_${lc}`, [...l('l', 9.5, 8.4, 1.5 * w), ...pale(E('l p 12,18 14.75,20.75/.4 20.75,14.75'))], text, lc, ['spelling', 'proofread', 'grammar']);
    put(`input-switch_${lc}`, [...pale(at(E(A('l')), 6, 7, .95)), ...l('l', 17.2, 16.8, 1.1 * w), ...pale(E('l p 16.75,3.75 7,20.25'))], text, lc, ['input', 'keyboard', 'ime', 'switch', 'toggle']);
    put(`transliterate_${lc}`, [...pale(at(E(A('l')), 6, 7, .95)), ...l('l', 16, 16, 1.35 * w), ...pale(E('l p 11.75,4.75 17.75,4.75/2 17.75,8.25; l p 15.6,6.25 17.75,8.4/.3 19.9,6.25'))], text, lc, ['transliterate', 'phonetic', 'type', 'romanise', ...(lc === 'bn' ? ['avro'] : [])]);
    if (!o.digits) continue;
    const D = DIGITS[o.digits]; D.forEach((d, n) => {
      const tags = ['number', 'digit', String(n), NUM[n]], x = (role, cx, cy, k) => at(E(els(d, role)), cx, cy, k);
      flat(`number-${n}_${lc}`, x('l', 12, 12, 2.1), dig, lc, tags); put(`circle-number-${n}_${lc}`, [...M('circle').els, ...x('d', 12, 12, 1.15)], dig, lc, tags); put(`square-number-${n}_${lc}`, [...M('square').els, ...x('d', 12, 12, 1.2)], dig, lc, tags);
    });
    put(`calendar_${lc}`, [...M('calendar').els, ...at(E(els(o.digits === 'han' ? DAY : D[o.rtl ? 2 : 1], 'd')), 12, 15.4, .85)], 'time', lc, ['calendar', 'date', 'day', ...({ bn: ['bangabda', 'বঙ্গাব্দ', 'পঞ্জিকা'], hi: ['bikram', 'sambat', 'पंचांग', 'पात्रो'], fa: ['jalali', 'shamsi', 'تقویم'], ar: ['hijri', 'تقويم'], ur: ['کیلنڈر'], th: ['buddhist', 'ปฏิทิน'], ja: ['暦'], zh: ['日历'] }[lc] || [])]);
    const row = (y) => (o.rtl ? `l p 3,${y - 1.9} 13.5,${y - 1.9}; l p 7.5,${y + 1.9} 13.5,${y + 1.9}` : `l p 10.5,${y - 1.9} 21,${y - 1.9}; l p 10.5,${y + 1.9} 16.5,${y + 1.9}`);
    put(`list-ordered_${lc}`, [...pale(E(row(6.75) + '; ' + row(17.25))), ...[1, 2].flatMap((n, i) => at(E(els(D[n], 'l')), o.rtl ? 18.6 : 5.4, 6.75 + 10.5 * i, .92))], text, lc, ['list', 'numbered', 'ordered']);
  }
  // Right to left: the question mark turns with the script, so these are drawn, never flipped.
  const q = (x, y, k, role = 'd') => at(E(els(LETTERS.q, role)), x, y, k), qt = ['help', 'question', 'support', 'faq', 'مساعدة', 'راهنما', 'مدد'];
  flat('question_ar', q(12, 12, 2.3, 'l'), text, 'ar', qt); put('help_ar', [...M('circle').els, ...q(12, 11.9, 1.3)], text, 'ar', qt);
  for (const [c, x, y, k] of [['square', 12, 11.9, 1.3], ['message', 12, 10.4, 1.05], ['file', 12, 14.4, .95], ['shield', 12, 11.5, 1.05]]) put(`${c}-help_ar`, [...M(c).els, ...q(x, y, k)], text, 'ar', qt);
  // Dates and notes that only one tradition uses.
  const cal = (key, k) => [...M('calendar').els, ...at(E(els(LETTERS[key], 'd')), 12, 15.4, k)];
  put('calendar-era_ja', cal('ling', .85), 'time', 'ja', ['era', 'reiwa', '令和', '元号']); put('calendar-rest_zh', cal('xiu', .85), 'time', 'zh', ['rest', 'holiday', 'day-off', '休', '节假日']);
  put('ruby_ja', [...at(E(els(LETTERS.zi, 'l')), 12, 14.6, 1.7), ...pale(E('b o 7.5 4 1.1; b o 12 4 1.1; b o 16.5 4 1.1'))], text, 'ja', ['ruby', 'furigana', 'ふりがな', 'ルビ', 'reading']);
  put('emphasis-marks_ja', [...at(E(els(LETTERS.ja, 'l')), 12, 15.2, 1.6), ...pale(E('b o 12 4.25 1.6'))], text, 'ja', ['emphasis', 'dots', '圏点', '傍点']);
  put('emphasis-marks_zh', [...at(E(els(LETTERS.zh, 'l')), 12, 9, 1.6), ...pale(E('b o 12 19.75 1.6'))], text, 'zh', ['emphasis', 'dots', '着重号']);
  put('pinyin_zh', [...at(E(els(LETTERS.zh, 'l')), 12, 15, 1.7), ...pale(E('l p 8.5,5.25 12,2.75/.3 15.5,5.25'))], text, 'zh', ['pinyin', '拼音', 'reading', 'tone']);

  // Currency signs from the masters, inside the shapes people already use for money.
  // Four signs lose their counters when they are scaled down, so they have a drawing of their own for small sizes (box of 8).
  const SMALL = { baht: 'd m M-2.900-3.200H1.100a1.600 1.600 0 0 1 0 3.200H-2.900z; d m M-2.900 0H1.500a1.600 1.600 0 0 1 0 3.200H-2.900z; d p -.3,-4.7 -.3,4.7', peso: 'd m M-1.700 4.200V-3.900H.4a2.400 2.400 0 0 1 0 4.800H-1.700; d p -3.7,-1.5 3.9,-1.5', shekel: 'd m M-4.100 3.500V-3.500H-.9A2.250 2.250 0 0 1 1.350-1.250V1.250; d m M4.100-3.500V3.500H.9A2.250 2.250 0 0 1-1.350 1.250V-1.250', dong: 'd c -.5 .5 2.200; d p 1.8,-4.4 1.8,2.700; d p -.3,-3.1 3.5,-3.1; d p -2.9,4.6 2.4,4.6' };
  const sign = (n, x, y, k) => (SMALL[n] ? at(E(SMALL[n]), x, y, k * 2.05) : big(n, x, y, k));
  const big = (n, x, y, k) => M(n).els.map((e) => ({ ...e, role: e.role === 'l' ? 'd' : 'k', at: [x - 12 * k, y - 12 * k, k] }));
  const SIGNS = ['baht', 'dong', 'riel', 'kip', 'tugrik', 'tenge', 'peso', 'shekel', 'rial', 'afghani', 'som', 'rupee-rs', 'rupee-nepal', 'rupiah', 'ringgit', 'yuan', 'yen-kanji', 'kyat', 'saudi-riyal', 'uae-dirham', 'omani-rial'];
  const OFFICIAL = new Set(['saudi-riyal', 'uae-dirham', 'omani-rial', 'rufiyaa']);
  for (const n of SIGNS) { const b = M(n), f = OFFICIAL.has(n);
    add(`circle-${n}`, b, [...M('circle').els, ...sign(n, 12, 12, f ? .58 : .56)], 'asia-money', 'container', [n, 'coin', 'price']);
    if (f) continue; // the official signs keep their clear space, so they are only set in a circle and a square
    add(`banknote-${n}`, b, [M('banknote').els[0], ...sign(n, 12, 12, .5)], 'asia-money', 'container', [n, 'cash', 'note']); add(`receipt-${n}`, b, [M('receipt').els[0], ...sign(n, 12, 10.4, .5)], 'asia-money', 'container', [n, 'bill', 'memo']);
  }
  for (const n of OFFICIAL) if (n !== 'rufiyaa') add(`square-${n}`, M(n), [...M('square').els, ...sign(n, 12, 12, .6)], 'asia-money', 'container', [n, 'price']);
}

// Right to left: reads data/direction.txt and marks every icon mirror, swap or nothing.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const SYM = new Set('plus minus x star heart up down pause lock user settings key clock bolt dot off'.split(' ')), READS = new Set(['check', 'help', 'dollar', 'search', 'edit', 'link', 'code', 'share', 'refresh', 'alert', 'play', 'clock', 'ai']);
export function direction(icons) {
  const f = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data/direction.txt'), exact = new Set(), stars = [], swap = {}, unknown = [];
  for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^(mirror|swap):\s*(.*)$/); if (!m) continue; for (const w of m[2].split(/\s+/)) { if (m[1] === 'swap') { const [a, b] = w.split('='); if (!icons.has(a) || !icons.has(b)) unknown.push(w); swap[a] = b; } else if (w.endsWith('*')) stars.push(w.slice(0, -1)); else { if (!icons.has(w)) unknown.push(w); exact.add(w); } } }
  const drawn = (n) => exact.has(n) || stars.some((s) => n.startsWith(s));
  for (const i of icons.values()) {
    if (i.locale) continue; // local drawings are already right for their script
    if (swap[i.name]) { i.dir = 'swap'; i.rtl = swap[i.name]; continue; }
    if (!i.recipe) { if (drawn(i.name)) i.dir = 'mirror'; continue; }
    if (i.recipe === 'container') { if (/-(arrow|chevron|chevrons)-(up-|down-)?(left|right)$/.test(i.name)) i.dir = 'mirror'; continue; }
    if (i.recipe === 'dot') { if (drawn(i.name.replace(/-dot$/, ''))) i.dir = 'mirror'; continue; }
    if (i.recipe === 'badge') { const m = i.name.match(/^(.*?)-(arrow-left|arrow-right|arrow-up|arrow-down|[a-z]+)$/); if (/^arrow-(left|right)$/.test(m[2])) i.dir = 'mirror'; else if (drawn(m[1]) && SYM.has(m[2].replace('arrow-', '')) && !READS.has(m[2])) i.dir = 'mirror'; }
  }
  return unknown;
}
