// Refuses a page without its proof, a page missing from the navigation (or the reverse),
// and forbidden text. Usage: node scripts/check.mjs [root]; extra forbidden words come
// from DOCS_FORBIDDEN (comma-separated), kept out of this public repository.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const LEVELS = new Set(['stub', 'docker', 'vm', 'ci', 'box', 'code']);
const REQUIRED = ['title', 'description', 'proof', 'proofVersion', 'proofDate', 'proofRef'];
// pending/ holds pages not yet walked on the stub: not published (.mintignore), not checked.
const SKIP = new Set(['node_modules', '.git', 'snippets', 'scripts', '.superpowers', 'pending']);
const BUILT_IN_FORBIDDEN = ['without any problem'];
// The switch page names no upstream maintainer (owner's rule); other pages may, e.g. "Not affiliated with IceWhale".
const PAGE_FORBIDDEN = { 'get-started/switch-from-casaos.mdx': ['icewhale', 'alvins82'] };

function navPages(node, out = []) {
  if (Array.isArray(node)) node.forEach((n) => navPages(n, out));
  else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (key === 'pages' && Array.isArray(value)) value.forEach((p) => (typeof p === 'string' ? out.push(p) : navPages(p, out)));
      else navPages(value, out);
    }
  }
  return out;
}

function mdxFiles(root, dir = '', out = []) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) mdxFiles(root, rel, out);
    else if (entry.name.endsWith('.mdx')) out.push(rel);
  }
  return out;
}

function frontmatter(text) {
  const lines = text.split(/\r?\n/);
  const meta = {};
  if (lines[0] !== '---') return meta;
  for (let i = 1; i < lines.length && lines[i] !== '---'; i++) {
    const m = lines[i].match(/^([A-Za-z]+):\s*(.*)$/);
    if (m) meta[m[1]] = m[2].trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  return meta;
}

export function checkSite(root, forbidden = []) {
  const errors = [];
  const listed = navPages(JSON.parse(fs.readFileSync(path.join(root, 'docs.json'), 'utf8')).navigation);
  const files = mdxFiles(root);
  for (const page of listed) {
    if (!files.includes(`${page}.mdx`)) errors.push(`${page}: listed in docs.json but ${page}.mdx is missing`);
  }
  const words = [...BUILT_IN_FORBIDDEN, ...forbidden].map((w) => w.trim().toLowerCase()).filter(Boolean);
  for (const file of files) {
    if (!listed.includes(file.slice(0, -4))) errors.push(`${file}: not in docs.json navigation`);
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    const meta = frontmatter(text);
    for (const key of REQUIRED) if (!meta[key]) errors.push(`${file}: missing ${key}`);
    const levels = (meta.proof || '').split(',').map((l) => l.trim()).filter(Boolean);
    for (const level of levels) if (!LEVELS.has(level)) errors.push(`${file}: unknown proof level '${level}'`);
    if (text.includes('<Steps>') && levels.length && levels.every((l) => l === 'code')) errors.push(`${file}: steps need more than code`);
    if (meta.proofVersion && !/^v\d+\.\d+\.\d+$/.test(meta.proofVersion)) errors.push(`${file}: proofVersion '${meta.proofVersion}' is not vX.Y.Z`);
    if (meta.proofDate && !/^\d{4}-\d{2}-\d{2}$/.test(meta.proofDate)) errors.push(`${file}: proofDate '${meta.proofDate}' is not YYYY-MM-DD`);
    const lower = text.toLowerCase();
    for (const word of [...words, ...(PAGE_FORBIDDEN[file] || [])]) if (lower.includes(word)) errors.push(`${file}: forbidden text '${word}'`);
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = checkSite(process.argv[2] || '.', (process.env.DOCS_FORBIDDEN || '').split(','));
  errors.forEach((e) => console.log(e));
  process.exit(errors.length ? 1 : 0);
}
