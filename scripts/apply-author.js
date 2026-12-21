#!/usr/bin/env node
/**
 * Antik Bilge - yazar bilgisi
 *
 * Her makaleye Özge Akbaba'yı yazar olarak işler. Tekrar çalıştırmak güvenlidir.
 *
 * Yeni bir makale yayımladıktan sonra çalıştırın:
 *   node scripts/apply-author.js
 *
 * Yaptıkları:
 * - Article JSON-LD "author" alanını yazar kişisine bağlar
 * - meta author / article:author değerlerini yazar adına çevirir
 * - "Bunları da Okuyun" bölümünden önce küçük yazar kutusunu ekler
 *   (yuvarlak küçük fotoğraf + "Yazar Özge Akbaba")
 * - Eski sürümden kalan başlık altı yazar satırını ve büyük yazar kutusunu kaldırır
 */

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const articlesDir = path.join(root, 'articles');

const AUTHOR = {
    name: 'Özge Akbaba',
    url: 'https://antikbilge.com/ozge-akbaba',
    id: 'https://antikbilge.com/ozge-akbaba#person',
    slug: 'ozge-akbaba',
};

const AUTHOR_JSON = `{"@type":"Person","@id":"${AUTHOR.id}","name":"${AUTHOR.name}","url":"${AUTHOR.url}"}`;

const AUTHOR_BOX = [
    '<aside class="author-box" aria-label="Yazar">',
    `<img src="../images/ozge-akbaba-yazar.webp" alt="${AUTHOR.name}" width="40" height="40" loading="lazy">`,
    `<p><span class="author-box-label">Yazar</span><a href="../${AUTHOR.slug}" rel="author">${AUTHOR.name}</a></p>`,
    '</aside>',
].join('');

function schemas(html) {
    const found = [];
    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        try {
            found.push({ data: JSON.parse(match[1]), start: match.index, raw: match[0] });
        } catch {
            // Geçersiz JSON-LD başka bir denetimin işi.
        }
    }
    return found;
}

function updateArticle(file) {
    let html = fs.readFileSync(file, 'utf8');
    const original = html;
    const name = path.relative(root, file);

    // 1) Article şemasındaki yazar
    const article = schemas(html).find((s) => s.data['@type'] === 'Article');
    if (!article) throw new Error(`${name}: Article şeması yok`);
    const authorPattern = /"author"\s*:\s*\{[^{}]*\}/;
    if (!authorPattern.test(article.raw)) throw new Error(`${name}: Article şemasında author alanı yok`);
    const newSchema = article.raw.replace(authorPattern, `"author":${AUTHOR_JSON}`);
    html = html.slice(0, article.start) + newSchema + html.slice(article.start + article.raw.length);

    // 2) meta etiketleri
    html = html
        .replace(/(<meta name="author" content=")[^"]*(")/, `$1${AUTHOR.name}$2`)
        .replace(/(<meta property="article:author" content=")[^"]*(")/, `$1${AUTHOR.name}$2`);

    // 3) Eski sürümün başlık altı yazar satırı
    html = html.replace(/<span class="author">Yazar: <a href="[^"]*" rel="author">[^<]*<\/a><\/span>/g, '');

    // 4) Makale sonundaki küçük yazar kutusu (eskisini değiştirir)
    html = html.replace(/<aside class="author-box"[\s\S]*?<\/aside>/g, '');
    const bodyStart = html.search(/<article\b[^>]*class="article-body"/);
    const related = bodyStart < 0 ? -1 : html.slice(bodyStart).search(/<(?:div|section) class="related-posts"/);
    if (related < 0) throw new Error(`${name}: "Bunları da Okuyun" bölümü bulunamadı`);
    const at = bodyStart + related;
    html = html.slice(0, at) + AUTHOR_BOX + html.slice(at);

    if (html !== original) fs.writeFileSync(file, html);
    return html !== original;
}

function main() {
    const files = fs.readdirSync(articlesDir)
        .filter((entry) => entry.endsWith('.html'))
        .sort()
        .map((entry) => path.join(articlesDir, entry));
    const changed = files.map(updateArticle).filter(Boolean).length;
    console.log(`${files.length} makale denetlendi, ${changed} makale güncellendi.`);
}

main();
