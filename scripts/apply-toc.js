#!/usr/bin/env node
// Adds a collapsed table of contents to long-form articles (travel guides are
// short and are skipped). Safe to run again: the existing list is rebuilt.

const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, '..', 'articles');
const SKIP = /^(Kaynakça|Kaynaklar|Bunları da Okuyun|İlgili (Makaleler|İçerikler|Yazılar))/i;
const MIN_HEADINGS = 5;

const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const slugify = (value) => value
  .replace(/&[a-z#0-9]+;/gi, ' ')
  .toLocaleLowerCase('tr')
  .replace(/[’'"“”]/g, '')
  .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ç/g, 'c')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  .slice(0, 60).replace(/-$/, '');

let changed = 0;
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.html'))) {
  if (file.endsWith('gezi-rehberi.html')) continue;
  const full = path.join(dir, file);
  const original = fs.readFileSync(full, 'utf8');
  const html = original.replace(/<details class="article-toc">[\s\S]*?<\/details>\r?\n?/, '');
  const open = '<article class="article-body">';
  const start = html.indexOf(open);
  const end = html.indexOf('</article>', start);
  if (start < 0 || end < 0) throw new Error(`${file}: article-body bulunamadı`);

  let body = html.slice(start, end);
  const used = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]));
  const items = [];
  body = body.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (tag, attrs, inner) => {
    const title = text(inner);
    if (SKIP.test(title)) return tag;
    const existing = attrs.match(/\bid=["']([^"']+)["']/);
    let id = existing && existing[1];
    if (!id) {
      const base = slugify(title) || 'bolum';
      id = base;
      for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
      used.add(id);
    }
    items.push(`<li><a href="#${id}">${title}</a></li>`);
    return existing ? tag : `<h2 id="${id}"${attrs}>${inner}</h2>`;
  });
  if (items.length < MIN_HEADINGS) continue;

  const toc = `<details class="article-toc"><summary>İçindekiler</summary><ol>${items.join('')}</ol></details>\n`;
  const first = body.search(/<h2\b/);
  body = body.slice(0, first) + toc + body.slice(first);
  const result = html.slice(0, start) + body + html.slice(end);
  if (result !== original) {
    fs.writeFileSync(full, result);
    changed += 1;
  }
}
console.log(`İçindekiler: ${changed} makale güncellendi.`);
