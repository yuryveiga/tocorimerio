import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadEnv } from './load-env.js';

await loadEnv();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const siteUrl = 'https://tocorimerio.com'; // Definitive production URL

if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase credentials not found in environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY).');
  console.error('Possíveis causas e soluções:');
  console.error('  • Local: crie um arquivo .env na raiz do projeto com:');
  console.error('      VITE_SUPABASE_URL=https://...');
  console.error('      VITE_SUPABASE_PUBLISHABLE_KEY=eyJ...');
  console.error('  • GitHub Actions: configure os Secrets do repositório:');
  console.error('      VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY');
  console.error('      em Settings > Secrets and variables > Actions');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Partner project for Maracanã matches
const PARTNER_URL = 'https://mwxbskzggzznxvkwgrnz.supabase.co';
const PARTNER_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im13eGJza3pnZ3p6bnh2a3dncm56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzNjE5OTUsImV4cCI6MjA4ODkzNzk5NX0.EFfaaN79uifOMgFdIZlQ5C8c-HQH-YodNGWf0MEcf9o';
const partnerSupabase = createClient(PARTNER_URL, PARTNER_KEY);

const slugify = (text) =>
  String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^\x00-\x7F]/g, '')   // Remove qualquer caracter no-ASCII restante
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');



// Blog addresses that redirect to another post never enter the sitemap.
const redirectedBlogSlugs = new Set(Object.keys(
  JSON.parse(fs.readFileSync(path.join(__dirname, '../src/lib/blogRedirects.json'), 'utf8'))
));
{
  const mainSource = fs.readFileSync(path.join(__dirname, '../src/main.tsx'), 'utf8');
  const legacy = mainSource.match(/const LEGACY_SLUGS[^=]*=\s*\{([\s\S]*?)\n\s*\};/);
  if (legacy) for (const m of legacy[1].matchAll(/^\s*"([^"]+)":\s*"[^"]+"/gm)) redirectedBlogSlugs.add(m[1]);
}

async function generateSitemap() {
  console.log('Generating dynamic sitemap...');

  try {
    // Fetch Tours
    const { data: tours, error: toursError } = await supabase
      .from('tours')
      .select('id, slug, title, title_es, updated_at, category, category_es, image_url, carousel_images_json, images_json')
      .eq('is_active', true);

    if (toursError) {
      console.warn('Could not fetch tours for sitemap (likely Invalid API Key):', toursError.message);
      return; // Stop gracefully
    }

    // Fetch Blog Posts
    const { data: posts, error: postsError } = await supabase
      .from('blog_posts')
      .select('slug, title, excerpt, updated_at, image_url')
      .eq('is_published', true);

    if (postsError) {
      console.warn('Could not fetch posts for sitemap (likely Invalid API Key):', postsError.message);
      return; // Stop gracefully
    }

    // Somente URLs públicas, indexáveis, canônicas e HTTP 200.
    // Sem /admin, /api, /carrinho, /checkout, /confirmacao, /r/ ou parâmetros.
    const staticPages = [
      { url: '' },
      { url: '/blog' },
      { url: '/about-us' },
      { url: '/contact' },
      { url: '/passeio' },
      { url: '/our-tours' },
      { url: '/experiences' },
      { url: '/city-tour' },
      { url: '/hiking' },
      { url: '/one-day' },
      { url: '/privacy-policy' },
      { url: '/things-to-do-in-rio-de-janeiro', languages: ['en'] },
      { url: '/private-tours-rio-de-janeiro', languages: ['en'] },
      { url: '/custom-private-tour-rio-de-janeiro', languages: ['en'] },
      { url: '/your-private-guide-in-rio', languages: ['en'] },
      { url: '/maracana-calendario' },
      { url: '/calendario-maracana-flamengo' },
      { url: '/football-experiences-in-rio-de-janeiro' },
    ];

    const escapeXml = (s) => String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

    const collectImages = (...sources) => {
      const urls = new Set();
      for (const src of sources) {
        if (!src) continue;
        if (typeof src === 'string') {
          if (src.startsWith('http')) urls.add(src);
        } else if (Array.isArray(src)) {
          src.forEach((item) => {
            if (typeof item === 'string' && item.startsWith('http')) urls.add(item);
            else if (item && typeof item === 'object') {
              const u = item.url || item.src || item.image_url || item.image;
              if (typeof u === 'string' && u.startsWith('http')) urls.add(u);
            }
          });
        }
      }
      return [...urls];
    };

    const imageBlock = (urls, caption) => urls.slice(0, 1000).map((u) =>
      `    <image:image>\n      <image:loc>${escapeXml(u)}</image:loc>\n` +
      (caption ? `      <image:caption>${escapeXml(caption)}</image:caption>\n` : '') +
      `    </image:image>\n`
    ).join('');

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;
    const languagesByPath = new Map();

    // As versões /pt e /es são incluídas somente quando a tradução existe.
    // changefreq/priority foram removidos: eram valores artificiais e o Google
    // os ignora. <lastmod> só aparece quando existe data real de modificação.

    // Static Pages
    staticPages.forEach(page => {
      const pagePath = page.url.toLowerCase() || '/';
      languagesByPath.set(pagePath, page.languages || ['en', 'pt', 'es']);
      const loc = `${siteUrl}${page.url.toLowerCase()}`;
      xml += `  <url>\n`;
      xml += `    <loc>${loc}</loc>\n`;
      xml += `  </url>\n`;
    });

    // Tours
    tours.forEach(tour => {
      let slug = slugify(tour.slug || tour.id);
      if (slug === 'maracana-matchday') return;
      if (slug.includes('niter-i') || slug.includes('niteroi')) {
        slug = 'um-dia-em-niteroi';
      }
      languagesByPath.set(`/passeio/${slug}`, [
        'en',
        ...(String(tour.title || '').trim() ? ['pt'] : []),
        ...(String(tour.title_es || '').trim() ? ['es'] : []),
      ]);
      xml += `  <url>\n`;
      xml += `    <loc>${siteUrl}/passeio/${slug}</loc>\n`;
      if (tour.updated_at) xml += `    <lastmod>${tour.updated_at.split('T')[0]}</lastmod>\n`;
      const tourImages = collectImages(tour.image_url, tour.carousel_images_json, tour.images_json);
      xml += imageBlock(tourImages, tour.title);
      xml += `  </url>\n`;
    });

    // Category landing pages
    const cats = new Set();
    tours.forEach(t => {
      const s = slugify(t.category);
      if (s) cats.add(s);
    });
    cats.forEach(c => {
      languagesByPath.set(`/passeios/${c}`, [
        'en',
        'pt',
        ...(tours.some(t => slugify(t.category) === c && String(t.category_es || '').trim()) ? ['es'] : []),
      ]);
      xml += `  <url>\n`;
      xml += `    <loc>${siteUrl}/passeios/${c}</loc>\n`;
      xml += `  </url>\n`;
    });
    for (const [alias, category] of Object.entries({ '/city-tour': 'city-tour', '/hiking': 'trilha', '/one-day': 'um-dia' })) {
      languagesByPath.set(alias, languagesByPath.get(`/passeios/${category}`) || ['en']);
    }

    // Maracanã matches from partner
    let matchesCount = 0;
    try {
      const { data: matches } = await partnerSupabase
        .from('matches')
        .select('id, slug, updated_at, hidden, home_team, away_team');
      const visible = (matches || []).filter(m => !m.hidden);
      visible.forEach(m => {
        let key = slugify(m.slug || `${m.home_team || ''}-vs-${m.away_team || ''}`) || m.id;

        if (!key) return;
        xml += `  <url>\n`;
        xml += `    <loc>${siteUrl}/match/${key}</loc>\n`;
        if (m.updated_at) xml += `    <lastmod>${m.updated_at.split('T')[0]}</lastmod>\n`;
        xml += `  </url>\n`;
      });
      matchesCount = visible.length;
    } catch (e) {
      console.warn('Could not fetch matches:', e.message);
    }

    // Blog Posts
    posts.forEach(post => {
      const slug = slugify(post.slug);
      if (redirectedBlogSlugs.has(slug)) return; // redirects elsewhere
      xml += `  <url>\n`;
      xml += `    <loc>${siteUrl}/blog/${slug}</loc>\n`;
      if (post.updated_at) xml += `    <lastmod>${post.updated_at.split('T')[0]}</lastmod>\n`;
      const postImages = collectImages(post.image_url);
      xml += imageBlock(postImages, post.title || post.excerpt);
      xml += `  </url>\n`;
    });

    xml += `</urlset>`;

    // Blog URLs have one English version. Other routes expose only their real translations.
    xml = xml.replace(/  <url>\n([\s\S]*?)  <\/url>\n/g, (block, inner) => {
      const m = inner.match(/<loc>([^<]*)<\/loc>/);
      if (!m) return block;
      const p = m[1].slice(siteUrl.length) || '/';
      if (p === '/blog' || p.startsWith('/blog/')) return block;
      const languages = languagesByPath.get(p) || ['en', 'pt', 'es'];
      const at = (pre) => `${siteUrl}${pre ? (p === '/' ? `/${pre}` : `/${pre}${p}`) : (p === '/' ? '' : p)}`;
      const alts = [
        ...(languages.includes('en') ? [['en', at(null)]] : []),
        ...(languages.includes('pt') ? [['pt-BR', at('pt')]] : []),
        ...(languages.includes('es') ? [['es', at('es')]] : []),
        ['x-default', at(null)],
      ].map(([l, h]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>\n`).join('');
      const prefixes = [null, ...(languages.includes('pt') ? ['pt'] : []), ...(languages.includes('es') ? ['es'] : [])];
      return prefixes.map((pre) =>
        `  <url>\n${inner.replace(/<loc>[^<]*<\/loc>/, `<loc>${at(pre)}</loc>`)}${alts}  </url>\n`).join('');
    });

    // Write to public/ (for local dev and git tracking)
    const publicPath = path.join(__dirname, '../public/sitemap.xml');
    fs.writeFileSync(publicPath, xml);
    console.log(`✅ Sitemap written to ${publicPath}`);

    // Write to dist/ (for production deploy — postbuild runs after vite build)
    const distPath = path.join(__dirname, '../dist/sitemap.xml');
    if (fs.existsSync(path.dirname(distPath))) {
      fs.writeFileSync(distPath, xml);
      console.log(`✅ Sitemap written to ${distPath}`);
    } else {
      console.warn(`⚠️  dist/ not found, skipping dist/sitemap.xml (run after build)`);
    }

    // Dedicated image sitemap (alternative submission format that GSC understands directly)
    let imgXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    imgXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;
    let imgCount = 0;
    tours.forEach((tour) => {
      let slug = slugify(tour.slug || tour.id);
      if (slug === 'maracana-matchday') return;
      if (slug.includes('niter-i') || slug.includes('niteroi')) slug = 'um-dia-em-niteroi';
      const urls = collectImages(tour.image_url, tour.carousel_images_json, tour.images_json);
      if (!urls.length) return;
      imgXml += `  <url>\n    <loc>${siteUrl}/passeio/${slug}</loc>\n${imageBlock(urls, tour.title)}  </url>\n`;
      imgCount += urls.length;
    });
    posts.forEach((post) => {
      const slug = slugify(post.slug);
      if (redirectedBlogSlugs.has(slug)) return;
      const urls = collectImages(post.image_url);
      if (!urls.length) return;
      imgXml += `  <url>\n    <loc>${siteUrl}/blog/${slug}</loc>\n${imageBlock(urls, post.title || post.excerpt)}  </url>\n`;
      imgCount += urls.length;
    });
    imgXml += `</urlset>`;
    const imgPath = path.join(__dirname, '../public/sitemap-images.xml');
    fs.writeFileSync(imgPath, imgXml);

    // Write image sitemap to dist/ as well
    const distImgPath = path.join(__dirname, '../dist/sitemap-images.xml');
    if (fs.existsSync(path.dirname(distImgPath))) {
      fs.writeFileSync(distImgPath, imgXml);
      console.log(`✅ Image sitemap written to ${distImgPath}`);
    }

    // Sitemap index pointing to both
    const indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${siteUrl}/sitemap.xml</loc></sitemap>\n  <sitemap><loc>${siteUrl}/sitemap-images.xml</loc></sitemap>\n</sitemapindex>\n`;
    const indexPath = path.join(__dirname, '../public/sitemap-index.xml');
    fs.writeFileSync(indexPath, indexXml);

    // Write sitemap index to dist/ as well
    const distIndexPath = path.join(__dirname, '../dist/sitemap-index.xml');
    if (fs.existsSync(path.dirname(distIndexPath))) {
      fs.writeFileSync(distIndexPath, indexXml);
    }

    console.log(`✅ Image sitemap written to ${imgPath} (${imgCount} images)`);
    console.log(`📄 Total: ${tours.length} tours, ${cats.size} categories, ${matchesCount} matches, ${posts.length} blog posts.`);

  } catch (error) {
    console.error('Error generating sitemap:', error);
    process.exit(1);
  }
}

generateSitemap();
