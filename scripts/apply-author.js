#!/usr/bin/env node
/**
 * Antik Bilge - yazar bilgisi
 *
 * Her makaleye Özge Akbaba'yı yazar olarak işler ve yazar sayfasındaki
 * makale listesini yeniden üretir. Tekrar çalıştırmak güvenlidir.
 *
 * Yeni bir makale yayımladıktan sonra çalıştırın:
 *   node scripts/apply-author.js
 *
 * Yaptıkları:
 * - Article JSON-LD "author" alanını yazar kişisine bağlar
 * - meta author / article:author değerlerini yazar adına çevirir
 * - Başlık altına "Yazar: Özge Akbaba" satırını ekler
 * - "Bunları da Okuyun" bölümünden önce yazar kutusunu ekler
 * - ozge-akbaba.html içindeki makale listesini günceller
 */

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const articlesDir = path.join(root, 'articles');
const authorPagePath = path.join(root, 'ozge-akbaba.html');

const AUTHOR = {
    name: 'Özge Akbaba',
    url: 'https://antikbilge.com/ozge-akbaba',
    id: 'https://antikbilge.com/ozge-akbaba#person',
    slug: 'ozge-akbaba',
};

const AUTHOR_JSON = `{"@type":"Person","@id":"${AUTHOR.id}","name":"${AUTHOR.name}","url":"${AUTHOR.url}"}`;

const BYLINE = `<span class="author">Yazar: <a href="../${AUTHOR.slug}" rel="author">${AUTHOR.name}</a></span>`;

const AUTHOR_BOX = [
    '<aside class="author-box" aria-label="Yazar hakkında">',
    `<a class="author-box-photo" href="../${AUTHOR.slug}"><img src="../images/ozge-akbaba-yazar.webp" alt="${AUTHOR.name}" width="240" height="240" loading="lazy"></a>`,
    '<div class="author-box-text">',
    '<p class="author-box-label">Yazar</p>',
    `<p class="author-box-name"><a href="../${AUTHOR.slug}" rel="author">${AUTHOR.name}</a></p>`,
    '<p class="author-box-bio">Sanat tarihçisi ve Antik Bilge\'nin kurucusu. Akdeniz Üniversitesi Sanat Tarihi Bölümü\'nden 2021\'de mezun oldu. Tarih, mitoloji, arkeoloji ve sanat tarihi üzerine yazıyor; Instagram ve YouTube\'da da bu konularda içerik üretiyor.</p>',
    `<a class="author-box-more" href="../${AUTHOR.slug}">Bütün yazıları</a>`,
    '</div>',
    '</aside>',
].join('');

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz',
    'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

const CATEGORY_ORDER = ['Mitoloji', 'Tarih', 'Sanat Tarihi', 'Arkeoloji', 'Gezi Rehberi'];

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatDate(iso) {
    const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
    return `${day} ${MONTHS[month - 1]} ${year}`;
}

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

    // 3) Başlık altındaki yazar satırı
    if (!html.includes('<span class="author">')) {
        const metaOpen = '<div class="article-meta">';
        if (!html.includes(metaOpen)) throw new Error(`${name}: article-meta bulunamadı`);
        html = html.replace(metaOpen, metaOpen + BYLINE);
    }

    // 4) Makale sonundaki yazar kutusu
    if (!html.includes('class="author-box"')) {
        const bodyStart = html.search(/<article\b[^>]*class="article-body"/);
        const related = html.slice(bodyStart).search(/<(?:div|section) class="related-posts"/);
        if (bodyStart < 0 || related < 0) throw new Error(`${name}: "Bunları da Okuyun" bölümü bulunamadı`);
        const at = bodyStart + related;
        html = html.slice(0, at) + AUTHOR_BOX + html.slice(at);
    }

    if (html !== original) fs.writeFileSync(file, html);

    const breadcrumb = schemas(html).find((s) => s.data['@type'] === 'BreadcrumbList').data.itemListElement;
    const finalArticle = schemas(html).find((s) => s.data['@type'] === 'Article').data;
    return {
        url: `articles/${path.basename(file, '.html')}`,
        title: breadcrumb[breadcrumb.length - 1].name,
        category: breadcrumb[1].name,
        published: String(finalArticle.datePublished).slice(0, 10),
        changed: html !== original,
    };
}

function renderList(articles) {
    const groups = new Map();
    for (const article of articles) {
        if (!groups.has(article.category)) groups.set(article.category, []);
        groups.get(article.category).push(article);
    }
    const order = [...groups.keys()].sort((a, b) => {
        const ia = CATEGORY_ORDER.indexOf(a);
        const ib = CATEGORY_ORDER.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'tr');
    });

    const lines = [`<p class="author-articles-count">Antik Bilge'de yayımlanmış ${articles.length} yazı</p>`];
    for (const category of order) {
        const items = groups.get(category).sort((a, b) =>
            b.published.localeCompare(a.published) || a.title.localeCompare(b.title, 'tr'));
        lines.push(`<section class="author-articles-group"><h2>${escapeHtml(category)} <span>(${items.length})</span></h2><ul>`);
        for (const item of items) {
            lines.push(`<li><a href="${item.url}">${escapeHtml(item.title)}</a> <time datetime="${item.published}">${formatDate(item.published)}</time></li>`);
        }
        lines.push('</ul></section>');
    }
    return lines.join('\n');
}

function main() {
    const files = fs.readdirSync(articlesDir)
        .filter((entry) => entry.endsWith('.html'))
        .sort()
        .map((entry) => path.join(articlesDir, entry));

    const articles = files.map(updateArticle);

    const page = fs.readFileSync(authorPagePath, 'utf8');
    const start = '<!-- AUTHOR-ARTICLES:START -->';
    const end = '<!-- AUTHOR-ARTICLES:END -->';
    const from = page.indexOf(start);
    const to = page.indexOf(end);
    if (from < 0 || to < 0) throw new Error('ozge-akbaba.html: makale listesi işaretleri bulunamadı');
    const updated = page.slice(0, from + start.length) + '\n' + renderList(articles) + '\n' + page.slice(to);
    if (updated !== page) fs.writeFileSync(authorPagePath, updated);

    const changed = articles.filter((a) => a.changed).length;
    console.log(`${articles.length} makale denetlendi, ${changed} makale güncellendi; yazar sayfası listesi yenilendi.`);
}

main();
