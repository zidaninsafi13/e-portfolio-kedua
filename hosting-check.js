const fs = require('fs');
const path = require('path');

const htmlFiles = fs.readdirSync('.').filter((file) => file.endsWith('.html'));
const missing = [];

function existsCaseSensitive(targetPath) {
  const parts = path.normalize(targetPath).split(/[\\/]+/).filter(Boolean);
  let current = '.';

  for (const part of parts) {
    let entries;
    try {
      entries = fs.readdirSync(current);
    } catch {
      return false;
    }

    if (!entries.includes(part)) return false;
    current = path.join(current, part);
  }

  return true;
}

for (const file of htmlFiles) {
  const text = fs.readFileSync(file, 'utf8');
  const ids = new Set([...text.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));

  for (const match of text.matchAll(/\s(href|src|data-file)="([^"]+)"/g)) {
    const url = match[2].replace(/&amp;/g, '&');

    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(url)) continue;

    if (url.startsWith('#')) {
      const id = decodeURIComponent(url.slice(1));
      if (id && !ids.has(id)) missing.push(`${file} -> ${url} (missing anchor)`);
      continue;
    }

    const [base, hash] = url.split('#');
    const cleanPath = base.split('?')[0];
    if (cleanPath && !existsCaseSensitive(path.join(path.dirname(file), cleanPath))) {
      missing.push(`${file} -> ${url} (missing file or case mismatch)`);
    }

    if (hash && cleanPath && htmlFiles.includes(path.basename(cleanPath))) {
      const targetText = fs.readFileSync(path.basename(cleanPath), 'utf8');
      const targetIds = new Set([...targetText.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
      if (!targetIds.has(decodeURIComponent(hash))) {
        missing.push(`${file} -> ${url} (missing target anchor)`);
      }
    }
  }
}

console.log(`HTML files checked: ${htmlFiles.length}`);
console.log(`Missing local refs: ${missing.length}`);
for (const item of missing) console.log(item);

process.exitCode = missing.length ? 1 : 0;