import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { content } from '../vanoworship/src/content.js';
import { storePath } from '../vanoworship/store/bloom.js';

const ROOT_DIR = resolve(import.meta.dirname, '..');
const DIST_DIR = resolve(ROOT_DIR, 'dist');
const DOWNLOAD_URL =
  process.env.VITE_DOWNLOAD_URL ||
  'https://github.com/edwardkatuuk/Website-Portfolio/releases/download/v3.6.2/VanoWorship-3.6.2-Setup.exe';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderVanoWorshipHtml(lang, isIdRoute) {
  const t = content[lang] || content.en;
  const portfolioHref = isIdRoute ? '../../' : '../';
  const altLangHref = isIdRoute ? '../' : './id/';

  const specsHtml = t.statement.specs
    .map(spec => `<li class="vw-spec-item"><span>${escapeHtml(spec.label)}</span></li>`)
    .join('');

  const bentoSpanBySlot = {
    'alpha-ndi': 'is-span-7',
    'lyric-animations': 'is-span-5',
    'vj-studio': 'is-span-4',
    'offline-bible': 'is-span-4',
    'qr-phone-cam': 'is-span-4',
    'stage-presets': 'is-span-6',
    'split-cam': 'is-span-6',
    'dual-display': 'is-span-6',
    'profile-packs': 'is-span-6',
  };

  const slotsHtml = t.features.slots
    .map(
      slot => `
        <article class="vw-bloom-card vw-feature-card ${bentoSpanBySlot[slot.id] || ''}">
          <div class="vw-feature-media-wrap">
            <div class="vw-feature-media" role="img" aria-label="${escapeHtml(slot.label || slot.title)}"></div>
          </div>
          <div class="vw-feature-copy">
            <h3 class="vw-feature-title">${escapeHtml(slot.title)}</h3>
            <p class="vw-feature-desc">${escapeHtml(slot.desc)}</p>
          </div>
        </article>`
    )
    .join('');

  const faqHtml = t.faq.items
    .map(
      item => `
        <article class="vw-faq-item">
          <div class="vw-faq-trigger">
            <span class="vw-faq-question">${escapeHtml(item.q)}</span>
          </div>
          <div class="vw-faq-panel">
            <p class="vw-faq-answer">${escapeHtml(item.a)}</p>
          </div>
        </article>`
    )
    .join('');

  return `<div class="vanoworship-page" data-prerendered>
      <div class="vw-top-controls" data-ready="true">
        <nav class="lang-switcher" aria-label="${escapeHtml(t.switcherAria)}">
          <a class="lang-btn${lang === 'en' ? ' is-active' : ''}" href="${isIdRoute ? '../' : './'}">ENG</a>
          <a class="lang-btn${lang === 'id' ? ' is-active' : ''}" href="${isIdRoute ? './' : './id/'}">ID</a>
        </nav>
        <a class="vw-top-download" href="${escapeHtml(DOWNLOAD_URL)}" download aria-label="${escapeHtml(t.topDownloadAria)}">${escapeHtml(t.topDownloadLabel)}</a>
      </div>
      <main class="vw-hero" data-ready="true" aria-labelledby="hero-title">
        <div class="vw-hero-content">
          <div class="vw-hero-text">
            <a class="version-tag" href="#download"><span class="version-dot" aria-hidden="true"></span><strong>v3.6.2</strong><span class="version-sep" aria-hidden="true"></span><span>${escapeHtml(t.versionTag)}</span></a>
            <h1 id="hero-title" class="vw-hero-headline">
              <span class="vw-line-mask"><span class="vw-line-inner">${escapeHtml(t.hero.line1)}</span></span>
              <span class="vw-line-mask"><span class="vw-line-inner">${escapeHtml(t.hero.line2)}</span></span>
              <span class="vw-line-mask is-serif-line"><span class="vw-line-inner vw-serif-bloom"><em>${escapeHtml(t.hero.line3Em)}</em></span></span>
            </h1>
            <p class="vw-hero-subtitle">${escapeHtml(t.hero.desc1)} ${escapeHtml(t.hero.desc2)} <em>${escapeHtml(t.hero.descEm)}</em></p>
          </div>
          <div class="vw-video-stage">
            <div class="vw-video-panel-main">
              <div class="vw-video-loader">
                <span class="vw-video-spinner" aria-hidden="true"></span>
                <span class="vw-video-loader-text">${escapeHtml(t.hero.videoLoading)}</span>
              </div>
            </div>
            <div class="vw-video-panel-output-wrap">
              <div class="vw-video-panel-output">
                <div class="vw-video-loader is-compact">
                  <span class="vw-video-spinner" aria-hidden="true"></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <section class="vw-valley-curtain" aria-label="${escapeHtml(t.features.ariaLabel)}">
        <div class="vw-valley-body">
          <div class="vw-statement-band">
            <div class="vw-statement-inner">
              <p class="vw-statement-copy">${escapeHtml(t.statement.body)} <em class="vw-serif-bloom">${escapeHtml(t.statement.accent)}</em></p>
              <ul class="vw-spec-strip">${specsHtml}</ul>
            </div>
          </div>
          <div class="vw-post-ridge-stage">
            <section class="vw-features-band" aria-labelledby="features-heading">
              <header class="vw-features-head">
                <span class="vw-features-eyebrow">${escapeHtml(t.features.eyebrow)}</span>
                <h2 id="features-heading" class="vw-features-title">${escapeHtml(t.features.titleStart)} <em class="vw-serif-bloom">${escapeHtml(t.features.titleEm)}</em></h2>
                <p class="vw-features-lead">${escapeHtml(t.features.lead)}</p>
              </header>
              <div class="vw-features-grid">${slotsHtml}</div>
            </section>
            <section id="store">
              <h2>VanoWorship Store</h2>
              <a href="${storePath(lang)}#midnight-bloom">Midnight Bloom · ${isIdRoute ? 'Lihat di Store' : 'Explore in Store'}</a>
            </section>
            <section id="faq" class="vw-faq-band" aria-labelledby="faq-heading">
              <div class="vw-faq-head">
                <div class="vw-faq-head-grid">
                  <h2 id="faq-heading" class="vw-faq-title">${escapeHtml(t.faq.titleStart)} <em class="vw-serif-bloom">${escapeHtml(t.faq.titleEm)}</em></h2>
                  <p class="vw-faq-lead">${escapeHtml(t.faq.lead)}</p>
                </div>
              </div>
              <div class="vw-faq-grid">${faqHtml}</div>
            </section>
            <footer id="download" class="vw-download-footer" aria-labelledby="footer-cta-heading">
              <div class="vw-footer-cta-box">
                <div class="vw-footer-copy">
                  <h2 id="footer-cta-heading" class="vw-footer-title">${escapeHtml(t.footer.titleStart)}<br /><em class="vw-serif-bloom">${escapeHtml(t.footer.titleEm)}</em></h2>
                  <p class="vw-footer-lead">${escapeHtml(t.footer.lead)}</p>
                </div>
                <div class="vw-footer-actions">
                  <a class="vw-btn-download" href="${escapeHtml(DOWNLOAD_URL)}" download>
                    <span class="vw-btn-label"><strong>${escapeHtml(t.footer.downloadLabel)}</strong> <small>${escapeHtml(t.footer.downloadSub)}</small></span>
                  </a>
                </div>
                <p class="vw-footer-meta">${escapeHtml(t.footer.metaNote)}</p>
              </div>
              <div class="vw-footer-bar">
                <span>${escapeHtml(t.footer.footerLeft)}</span>
                <div class="vw-footer-links">
                  <a class="vw-footer-link" href="${altLangHref}">${escapeHtml(t.footer.altLangLabel)}</a>
                  <a class="vw-footer-link" href="${portfolioHref}">${escapeHtml(t.footer.footerLink)}</a>
                </div>
              </div>
              <div class="vw-footer-wordmark-stage" aria-hidden="true">
                <div class="vw-footer-wordmark"><span>Vano</span><em>Worship</em></div>
              </div>
            </footer>
          </div>
        </div>
      </section>
    </div>`;
}

function renderPortfolioHtml(portfolioData, contacts) {
  const projectsHtml = portfolioData.projects
    .map(project => {
      const categoriesHtml = project.categories
        .map(
          cat => `
            <li>
              <strong>${escapeHtml(cat.name)}</strong> (${escapeHtml(cat.year)}) — ${escapeHtml(cat.role)} · ${escapeHtml(cat.software)}
              <p>${escapeHtml(cat.description)}</p>
            </li>`
        )
        .join('');
      return `
        <article>
          <h3>${escapeHtml(project.name)}</h3>
          <ul>${categoriesHtml}</ul>
        </article>`;
    })
    .join('');

  return `<main class="portfolio-stage" data-prerendered style="padding:2rem;max-width:56rem;margin:0 auto;color:#f4f4f6;">
      <section aria-labelledby="card-about-name">
        <h1 id="card-about-name">Estevano E. Katuuk (Edward Katuuk)</h1>
        <p>Designer, photographer, video editor from Indonesia, and creator of VanoWorship — a free, offline worship presentation software for Windows.</p>
        <nav aria-label="Portfolio sections" style="display:flex;gap:1.25rem;flex-wrap:wrap;margin:1rem 0;">
          <a href="./vanoworship/" style="color:#81def8;">VanoWorship (English)</a>
          <a href="./vanoworship/id/" style="color:#81def8;">VanoWorship (Bahasa Indonesia)</a>
          <a href="${escapeHtml(contacts.instagramURL)}" rel="noopener noreferrer" style="color:#81def8;">Instagram (${escapeHtml(contacts.instagramUsername)})</a>
          <a href="mailto:${escapeHtml(contacts.email)}" style="color:#81def8;">Email (${escapeHtml(contacts.email)})</a>
        </nav>
      </section>
      <section aria-label="My Works">
        <h2>My Works</h2>
        ${projectsHtml}
      </section>
    </main>`;
}

async function injectIntoDist(relHtmlPath, innerHtml) {
  const fullPath = resolve(DIST_DIR, relHtmlPath);
  const raw = await readFile(fullPath, 'utf8');
  const rootMarker = '<div id="root"></div>';
  if (!raw.includes(rootMarker)) {
    throw new Error(`Expected ${rootMarker} in ${fullPath}`);
  }
  const updated = raw.replace(rootMarker, `<div id="root">${innerHtml}</div>`);
  await writeFile(fullPath, updated, 'utf8');
}

async function main() {
  const portfolioData = JSON.parse(
    await readFile(resolve(ROOT_DIR, 'portfolio/src/portfolio-data.json'), 'utf8')
  );
  const contacts = JSON.parse(
    await readFile(resolve(ROOT_DIR, 'portfolio/src/contacts.json'), 'utf8')
  );

  await Promise.all([
    injectIntoDist('index.html', renderPortfolioHtml(portfolioData, contacts)),
    injectIntoDist('vanoworship/index.html', renderVanoWorshipHtml('en', false)),
    injectIntoDist('vanoworship/id/index.html', renderVanoWorshipHtml('id', true)),
  ]);

  console.log('Prerendered SEO HTML into dist/index.html, dist/vanoworship/index.html, and dist/vanoworship/id/index.html');
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
