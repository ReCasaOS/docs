// Weekly drift check: do the pages still match the dashboard of the latest release?
// Prints a Markdown report on stdout: bold labels no longer among the English strings of the
// CasaOS-UI that the latest ReCasaOS release ships, pages proven long ago, the banner's release.
// Exit 0 when there is nothing to report, 1 when there is. Usage: node scripts/drift.mjs [root]
// Bold text that is not an interface label goes in scripts/drift-ignore.txt, one per line (# starts a comment).
// shortcut: only text that goes through en_US.json is known; text written straight into a .vue template
// (ImportPanel's Docker CLI switch) is not, scan the templates too if that ever hides a rename.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// shortcut: counts releases by the last number of the tag, wrong across a minor bump (v0.5.x to v0.6.0); compare dates then.
const STALE_AFTER = 30; // releases since a page was proven
const BANNER_AFTER = 10; // releases the banner may lag behind Latest

export function boldLabels(text) {
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  return [...body.matchAll(/\*\*([^*\n]+?)\*\*/g)].map((m) => m[1].trim());
}

export function missingLabels(labels, values, ignore) {
  const skip = new Set(ignore);
  // a release number in bold (the version the pages describe) is never a label
  return [...new Set(labels)].filter((l) => !skip.has(l) && !/^v\d+\.\d+\.\d+$/.test(l) && !values.some((v) => v === l || v.includes(l)));
}

export function releasesBehind(from, to) {
  const n = (t) => Number(String(t).split('.').pop());
  return n(to) - n(from);
}

async function text(url) {
  const headers = { 'User-Agent': 'recasaos-docs-drift' };
  if (process.env.GH_TOKEN && url.startsWith('https://api.github.com/')) headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
}

async function main(root) {
  const latest = JSON.parse(await text('https://api.github.com/repos/ReCasaOS/CasaOS-Install/releases/latest')).tag_name;
  const env = await text(`https://raw.githubusercontent.com/ReCasaOS/CasaOS-Install/${latest}/release/components.env`);
  const ui = env.match(/^CASAOS_UI_COMMIT=(\S+)/m)[1];
  const values = Object.values(JSON.parse(await text(`https://raw.githubusercontent.com/ReCasaOS/CasaOS-UI/${ui}/src/assets/lang/en_US.json`)));
  const ignorePath = path.join(root, 'scripts', 'drift-ignore.txt');
  const ignore = fs.existsSync(ignorePath) ? fs.readFileSync(ignorePath, 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#')) : [];
  const docs = JSON.parse(fs.readFileSync(path.join(root, 'docs.json'), 'utf8'));
  const pages = docs.navigation.groups.flatMap((g) => g.pages);
  const missing = [], stale = [];
  for (const p of pages) {
    const t = fs.readFileSync(path.join(root, `${p}.mdx`), 'utf8');
    const gone = missingLabels(boldLabels(t), values, ignore);
    if (gone.length) missing.push(`- \`${p}\`: ${gone.map((l) => `**${l}**`).join(', ')}`);
    const v = (t.match(/^proofVersion:\s*(\S+)/m) || [])[1];
    if (v && releasesBehind(v, latest) > STALE_AFTER) stale.push(`- \`${p}\`: proven on ${v}`);
  }
  const banner = (docs.banner?.content.match(/v\d+\.\d+\.\d+/) || [])[0];
  const bannerLate = !banner || releasesBehind(banner, latest) > BANNER_AFTER;
  const out = [`Latest release: **${latest}** (CasaOS-UI \`${ui.slice(0, 8)}\`). The banner names ${banner || 'no release'}.`, ''];
  if (bannerLate) out.push(`## The banner is more than ${BANNER_AFTER} releases behind`, '', 'Walk what changed since, then move the banner of `docs.json` to the release the pages now describe.', '');
  if (missing.length) out.push('## Labels the dashboard no longer shows', '', 'Walk these pages again on the stub, or add the text to `scripts/drift-ignore.txt` if it is not a label.', '', ...missing, '');
  if (stale.length) out.push(`## Pages proven more than ${STALE_AFTER} releases ago`, '', ...stale, '');
  console.log(out.join('\n'));
  return missing.length || stale.length || bannerLate ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2] || '.').then((code) => process.exit(code), (e) => { console.error(e.message); process.exit(2); });
}
