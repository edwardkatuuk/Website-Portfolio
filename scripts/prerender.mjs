import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { copy } from '../vanoworship/src/locales.js';

const ROOT_DIR = resolve(import.meta.dirname, '..');
const DIST_DIR = resolve(ROOT_DIR, 'dist');
const DOWNLOAD_URL =
  process.env.VITE_DOWNLOAD_URL ||
  'https://github.com/edwardkatuuk/Website-Portfolio/releases/download/Installer_VanoWorship/VanoWorship-1.0.0-Setup.exe';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderVanoWorshipHtml(lang, isIdRoute) {
  const t = copy[lang] || copy.en;
  const portfolioHref = isIdRoute ? '../../' : '../';
  const altLangHref = isIdRoute ? '../' : './id/';
  const [colLabel, vwLabel, ...otherCols] = t.compare.columns;

  const panelsHtml = t.panels.items
    .map(
      panel => `
        <article class="vw-about-card">
          <span class="vw-panel-tag">${escapeHtml(panel.num)} · ${escapeHtml(panel.tag)}</span>
          <h3>${escapeHtml(panel.title)}</h3>
          <p class="vw-ql-hook">${escapeHtml(panel.hook)}</p>
          <p>${escapeHtml(panel.summary)}</p>
          <ul class="vw-panel-highlights">
            ${panel.highlights.map(item => `<li class="vw-panel-highlight-row"><span>${escapeHtml(item)}</span></li>`).join('')}
          </ul>
        </article>`
    )
    .join('');

  const chaptersHtml = t.showcase.chapters
    .map(
      ch => `
        <article class="vw-about-card">
          <span class="vw-panel-tag">${escapeHtml(ch.num)} · ${escapeHtml(ch.tag)}</span>
          <h3>${escapeHtml(ch.title)}</h3>
          <p>${escapeHtml(ch.summary)}</p>
        </article>`
    )
    .join('');

  const featuresHtml = t.purpose.features
    .map(
      feat => `
        <article class="vw-about-card">
          <span class="vw-panel-tag">${escapeHtml(feat.tag)}</span>
          <h3>${escapeHtml(feat.title)}</h3>
          <p>${escapeHtml(feat.summary)}</p>
          <p><small>${escapeHtml(feat.specLabel)}: ${escapeHtml(feat.specValue)}</small></p>
        </article>`
    )
    .join('');

  const aboutCardsHtml = t.about.cards
    .map(
      card => `
        <article class="vw-about-card">
          <h3>${escapeHtml(card.title)}</h3>
          <p>${escapeHtml(card.body)}</p>
        </article>`
    )
    .join('');

  const compareRowsHtml = t.compare.rows
    .map(
      ([feature, vano, ew, pp, fs]) => `
        <tr>
          <th scope="row">${escapeHtml(feature)}</th>
          <td class="is-vano">${escapeHtml(vano)}</td>
          <td>${escapeHtml(ew)}</td>
          <td>${escapeHtml(pp)}</td>
          <td>${escapeHtml(fs)}</td>
        </tr>`
    )
    .join('');

  const faqHtml = t.faq.items
    .map(
      item => `
        <article class="vw-faq-card">
          <h3>${escapeHtml(item.q)}</h3>
          <p>${escapeHtml(item.a)}</p>
        </article>`
    )
    .join('');

  return `<div class="vanoworship-page">
      <nav class="lang-switcher" data-ready="true" aria-label="${escapeHtml(t.switcherAria)}">
        <a class="lang-btn${lang === 'en' ? ' is-active' : ''}" href="${isIdRoute ? '../' : './'}">ENG</a>
        <a class="lang-btn${lang === 'id' ? ' is-active' : ''}" href="${isIdRoute ? './' : './id/'}">ID</a>
      </nav>
      <main class="hero" data-ready="true" aria-labelledby="hero-title">
        <div class="hero-inner">
          <h1 id="hero-title" class="headline">
            <span class="headline-line">${escapeHtml(t.hero.line1)}</span>
            <span class="headline-line"><em>${escapeHtml(t.hero.line2Em)}</em> ${escapeHtml(t.hero.line2Rest)}</span>
            <span class="headline-line">${escapeHtml(t.hero.line3)}</span>
          </h1>
          <p class="description">${escapeHtml(t.hero.desc1)} ${escapeHtml(t.hero.desc2)} <em>${escapeHtml(t.hero.descEm)}</em></p>
          <div class="actions">
            <a class="button button-primary" href="${escapeHtml(DOWNLOAD_URL)}" download>
              <span>${escapeHtml(t.hero.downloadLabel)} <small>${escapeHtml(t.hero.downloadSub)}</small></span>
            </a>
            <a class="button button-support" href="#about-vanoworship">
              <span class="support-label">${escapeHtml(t.about.kicker)}</span>
            </a>
          </div>
        </div>
      </main>
      <div class="vw-showcase">
        <section class="vw-container vw-panels-band" aria-labelledby="panels-heading">
          <div class="vw-showcase-intro">
            <span class="vw-kicker">${escapeHtml(t.panels.kicker)}</span>
            <h2 id="panels-heading" class="vw-heading">${escapeHtml(t.panels.titleStart)} <em>${escapeHtml(t.panels.titleEm)}</em></h2>
            <p class="vw-lead">${escapeHtml(t.panels.lead)}</p>
          </div>
          <div class="vw-about-grid">${panelsHtml}</div>
        </section>
        <section class="vw-container vw-showcase-band" aria-labelledby="video-heading">
          <div class="vw-showcase-intro is-band-wide">
            <span class="vw-kicker">${escapeHtml(t.showcase.kicker)}</span>
            <h2 id="video-heading" class="vw-heading">${escapeHtml(t.showcase.titleStart)} <em>${escapeHtml(t.showcase.titleEm)}</em></h2>
            <p class="vw-lead">${escapeHtml(t.showcase.lead)}</p>
          </div>
          <div class="vw-about-grid">${chaptersHtml}</div>
        </section>
        <section class="vw-container vw-purpose-band" aria-labelledby="features-heading">
          <div class="vw-showcase-intro is-band-wide">
            <span class="vw-kicker">${escapeHtml(t.purpose.kicker)}</span>
            <h2 id="features-heading" class="vw-heading">${escapeHtml(t.purpose.titleStart)} <em>${escapeHtml(t.purpose.titleEm)}</em> ${escapeHtml(t.purpose.titleEnd)}</h2>
            <p class="vw-lead">${escapeHtml(t.purpose.lead)}</p>
          </div>
          <div class="vw-about-grid">${featuresHtml}</div>
        </section>
        <section id="about-vanoworship" class="vw-container vw-about-band" aria-labelledby="about-heading">
          <div class="vw-grid vw-about-head">
            <div class="vw-about-intro">
              <span class="vw-kicker">${escapeHtml(t.about.kicker)}</span>
              <h2 id="about-heading" class="vw-heading">${escapeHtml(t.about.titleStart)} <em>${escapeHtml(t.about.titleEm)}</em></h2>
              <p class="vw-lead">${escapeHtml(t.about.lead)}</p>
            </div>
            <figure class="vw-about-visual">
              <img src="/og/vanoworship-preview.jpg" width="1024" height="553" alt="${escapeHtml(t.about.previewAlt)}" decoding="async" />
              <figcaption>${escapeHtml(t.about.previewCaption)}</figcaption>
            </figure>
          </div>
          <div class="vw-about-grid">${aboutCardsHtml}</div>
        </section>
        <section id="compare" class="vw-container vw-compare-band" aria-labelledby="compare-heading">
          <div class="vw-showcase-intro is-band-wide">
            <span class="vw-kicker">${escapeHtml(t.compare.kicker)}</span>
            <h2 id="compare-heading" class="vw-heading">${escapeHtml(t.compare.titleStart)} <em>${escapeHtml(t.compare.titleEm)}</em></h2>
            <p class="vw-lead">${escapeHtml(t.compare.lead)}</p>
          </div>
          <div class="vw-compare-surface">
            <div class="vw-compare-scroll">
              <table class="vw-compare-table">
                <thead>
                  <tr>
                    <th scope="col">${escapeHtml(colLabel)}</th>
                    <th scope="col" class="is-vano">${escapeHtml(vwLabel)}</th>
                    ${otherCols.map(c => `<th scope="col">${escapeHtml(c)}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>${compareRowsHtml}</tbody>
              </table>
            </div>
          </div>
        </section>
        <section id="faq" class="vw-container vw-faq-band" aria-labelledby="faq-heading">
          <div class="vw-showcase-intro is-band-wide">
            <span class="vw-kicker">${escapeHtml(t.faq.kicker)}</span>
            <h2 id="faq-heading" class="vw-heading">${escapeHtml(t.faq.titleStart)} <em>${escapeHtml(t.faq.titleEm)}</em></h2>
          </div>
          <div class="vw-faq-grid">${faqHtml}</div>
        </section>
        <section class="vw-container vw-cta-band" aria-labelledby="cta-heading">
          <div class="vw-cta-panel">
            <div class="vw-cta-copy">
              <span class="vw-kicker">${escapeHtml(t.cta.kicker)}</span>
              <h2 id="cta-heading" class="vw-heading">${escapeHtml(t.cta.titleStart)} <em>${escapeHtml(t.cta.titleEm)}</em>${escapeHtml(t.cta.titleEnd)}</h2>
              <p class="vw-lead">${escapeHtml(t.cta.lead)}</p>
            </div>
            <div class="vw-cta-actions">
              <a class="button button-primary" href="${escapeHtml(DOWNLOAD_URL)}" download>
                <span>${escapeHtml(t.hero.downloadLabel)} <small>${escapeHtml(t.hero.downloadSub)}</small></span>
              </a>
            </div>
          </div>
          <footer class="vw-footer">
            <span>${escapeHtml(t.cta.footerLeft)}</span>
            <div class="vw-footer-links">
              <a class="vw-portfolio-link" href="${altLangHref}">${escapeHtml(t.cta.altLangLabel)}</a>
              <a class="vw-portfolio-link" href="${portfolioHref}">${escapeHtml(t.cta.footerLink)}</a>
            </div>
          </footer>
        </section>
      </div>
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

  return `<main class="portfolio-stage" style="padding:2rem;max-width:56rem;margin:0 auto;color:#f4f4f6;">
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
