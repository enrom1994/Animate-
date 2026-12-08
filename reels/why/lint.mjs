// node reels/why/lint.mjs [files...]   (default: every .js in look/ and every .html under reels/why)   exit 1 = fix first
// Finds code swallowed by a // comment on the same line (the comment hides everything after it; four times now). Run it after
// every edit to these files. The same rule runs inside check.mjs.
import fs from 'node:fs'; import path from 'node:path';
const WHY = path.dirname(new URL(import.meta.url).pathname);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === 'assets' || e.name.startsWith('.') ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
// the Why channel and One Bad Day (reels/story) share this check
const files = process.argv.length > 2 ? process.argv.slice(2) : [...walk(WHY), ...(fs.existsSync(path.join(WHY, '../story')) ? walk(path.join(WHY, '../story')) : [])].filter(f => /look\/.*\.js$|\.html$/.test(f));
let bad = 0;
for (const f of files) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
  const k = l.indexOf('//'); if (k < 0 || !l.slice(0, k).trim() || /https?:\/\/|'\/\/|"\/\//.test(l)) return;
  const after = l.slice(k + 2);
  if ((/(^|\s)(const|let|for|if|return|else)\s*[\(\{\w]/.test(after) || /[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*\s*\([^)]*\)\s*;/.test(after)) && /[;{}]\s*$|\);/.test(after)) {
    console.log(`${path.relative(WHY, f)}:${i + 1}: code after a // is commented out: …${after.slice(0, 90)}`); bad++; } });
console.log(bad ? `${bad} problem(s)` : `lint clean (${files.length} files)`); process.exit(bad ? 1 : 0);
