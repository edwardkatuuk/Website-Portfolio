import { bloomOffer, checkout } from './bloom.js'
import { resolve } from 'node:path'
import { icon, mark } from '../src/brand.js'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Clapperboard, Download, Monitor, Play, Repeat, ShoppingBag, Sparkles, X,
} from 'lucide-react'

const routes = ['en','id'].flatMap(lang => {
  const home = lang === 'id' ? '/vanoworship/id/' : '/vanoworship/'
  return [false,true].map(product => ({
    lang, home, product,
    path: home + 'store/' + (product ? 'midnight-bloom/' : ''),
  }))
})
export const storePages = Object.fromEntries(routes.map(({lang,product,path}) => [
  (product ? 'bloom' : 'store') + lang, resolve(import.meta.dirname, '../..', path.slice(1), 'index.html')
]))

// Render the localized catalog as HTML during development and build.
// No framework or payment library is needed in the visitor's browser.
export function storePlugin() {
  return {
    name: 'vanoworship-store',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        if (!html.includes('<!-- vanoworship-store -->')) return html
        const page = routes.find(r => context.path === r.path + 'index.html' || context.path === r.path)
        if (!page) throw new Error('Unrecognized store route ' + context.path)
        return html.replace('<!-- vanoworship-store -->', () => renderPage(page))
      },
    },
  }
}

const origin = 'https://www.edwardkatuuk.my.id'
const media = '/vanoworship/bloom'
const email = 'vanoworship@gmail.com'
const variants = [
  ['Ambience', 'A quiet sky of twinkling stars.', 'Langit malam dengan bintang berkelip.'],
  ['Low', 'Small bursts on the horizon.', 'Letupan kecil di kejauhan.'],
  ['Medium', 'Fireworks alternate on either side.', 'Kembang api bergantian di kiri dan kanan.'],
  ['High', 'Fly through showers of golden sparks.', 'Melaju di antara percikan keemasan.'],
]

function renderPage({lang, home, product, path}) {
  const id = lang === 'id'
  const t = (en,indonesian) => id ? indonesian : en
  const enPath = path.replace('/id/', '/')
  const idPath = enPath.replace('/vanoworship/', '/vanoworship/id/')
  const title = product ? 'Midnight Bloom — VanoWorship Store' : 'VanoWorship Store — Motion Backgrounds'
  const description = product ? t(
    'Golden fireworks light up a midnight sky, leaving the center clear for your lyrics.',
    'Kembang api keemasan menghiasi langit malam, menyisakan ruang di tengah agar lirik tetap terbaca.'
  ) : t('Motion backgrounds for worship, from projectors to LED walls.',
        'Koleksi video latar ibadah untuk proyektor dan layar LED.')
  const offer = bloomOffer(lang)
  const price = `<div class="price"><strong>${offer.price}</strong>
    <del>${offer.regular}</del></div>`
  const preview = t('Watch preview','Putar pratinjau')
  const close = `<button class="close" aria-label="${t('Close','Tutup')}">${icon(X,22)}</button>`
  const gallery = `<section class="previews wrap">
        <div class="eyebrow">Midnight Bloom &nbsp; / &nbsp; High Contrast</div>
        <h2>${t('Four levels of light','Empat tingkat cahaya')}</h2>
        <div class="gallery">
          ${variants.map(([name,en,indonesian]) => `
            <button data-video="${name.toLowerCase()}-preview" data-title="${name}" aria-label="${preview} · ${name}">
              <span class="still">
                <img width="480" height="270" src="${media}/${name.toLowerCase()}.webp" alt="">
                <span>${icon(Play,17)}</span>
              </span>
              <span class="caption">${name} <small>0:16</small></span>
              <span class="variant-copy">${t(en,indonesian)}</span>
            </button>`).join('')}
        </div>
        <p class="note">${t('Only previews carry the VanoWorship watermark.','Watermark VanoWorship hanya muncul di pratinjau.')}</p>
      </section>`
  const buyLink = `<a class="cta" id="buy" href="${checkout}">${icon(ShoppingBag,19)} ${offer.buy} ${icon(ArrowUpRight,17)}</a>`
  const trailer = `<button class="watch" data-video="preview">${icon(Play,16)} Trailer <small>0:24</small></button>`
  const catalog = `
    <main>
      <section class="premiere" id="midnight-bloom">
        <div class="special">${icon(Sparkles,18)} ${t('New Year Special','Edisi Tahun Baru')} ${icon(Sparkles,18)}</div>
        <h1><a href="./midnight-bloom/">Midnight <span>Bloom</span></a></h1>
        ${trailer}
      </section>
      <section class="listing wrap" aria-label="Midnight Bloom">
        <a class="cover" href="./midnight-bloom/">
          <img src="${media}/cover-768.webp" width="768" height="432" alt="Midnight Bloom">
        </a>
        <div class="summary">
          <h2>Motion Background Pack</h2>
          <p>${t('4 seamless loops · 3 resolutions · 12 MP4 files','4 video loop · 3 resolusi · 12 file MP4')}</p>
          <a href="./midnight-bloom/" class="view-pack">${t('View pack details','Lihat detail paket')} ${icon(ArrowRight,16)}</a>
        </div>
        <div class="sale">
          ${price}
          <span>${offer.saving}</span>
        </div>
        ${buyLink}
      </section>
      ${gallery}
    </main>`

  const detail = `
    <main>
      <div class="showcase wrap">
        <div class="heading">
          <div class="special">${icon(Sparkles,18)} ${t('New Year Special','Edisi Tahun Baru')}</div>
          <h1>Midnight <span>Bloom</span></h1>
        </div>
        <video class="hero-preview" src="${media}/preview.mp4" poster="${media}/cover-768.webp"
          width="1280" height="720" autoplay muted loop playsinline controls
          aria-label="${t('Midnight Bloom trailer','Trailer Midnight Bloom')}"></video>
        <div class="purchase">
          <p>${description}</p>
          <div class="offer">${price}<span>${offer.saving}</span></div>
          <div class="actions">
            ${buyLink}
            ${trailer}
          </div>
          <small class="digital">${icon(Download,15)} ${t('Digital download · 12 MP4 files + license','Unduhan digital · 12 file MP4 + lisensi')}</small>
        </div>
      </div>
      <ul class="specs wrap">
        <li>${icon(Repeat,27)}<div>${t('4 seamless loops','4 video loop')}<small>${t('16 seconds each','16 detik per video')}</small></div></li>
        <li>${icon(Monitor,27)}<div>${t('3 resolutions','3 resolusi')}<small>Full HD &amp; Ultrawide</small></div></li>
        <li>${icon(Clapperboard,27)}<div>MP4 · H.264<small>30 fps · Rec.709</small></div></li>
      </ul>
      ${gallery}
      <section class="info wrap">
          <h2>${t('Pack details','Detail paket')}</h2>
          <div>
            <details>
              <summary>${t('Files and resolutions','File dan resolusi')}</summary>
              <p>${t('Each loop comes in 1920 × 1080, 2560 × 1080 and 5120 × 2160. The pack includes 12 MP4 files in three RAR archives and a PDF license.',
                'Setiap loop tersedia dalam resolusi 1920 × 1080, 2560 × 1080 dan 5120 × 2160. Paket berisi 12 file MP4 dalam tiga arsip RAR beserta lisensi PDF.')}</p>
            </details>
            <details>
              <summary>${t('Usage and license','Penggunaan dan lisensi')}</summary>
              <p>${t('You or your church can use and adjust the visuals for services, live streams and recordings. The license is non-exclusive and non-transferable. Resale, file sharing and Content ID registration are prohibited.',
                'Anda atau gereja Anda boleh menggunakan dan menyesuaikan visual untuk ibadah, siaran langsung, dan rekaman. Lisensi bersifat non-eksklusif dan tidak dapat dialihkan. Dilarang menjual ulang, membagikan file, atau mendaftarkan karya ke Content ID.')}</p>
            </details>
            <details>
              <summary>${t('Payment and delivery','Pembayaran dan pengiriman')}</summary>
              <p>${t('Checkout takes place on Lynk. Use an active email address for your digital order. Questions?',
                'Pembayaran dilakukan di Lynk. Gunakan alamat email aktif saat membeli paket digital ini. Ada pertanyaan?')} <a href="mailto:${email}">${email}</a></p>
            </details>
          </div>
        </section>
    </main>`

  return `<html lang="${lang}" data-product="midnight-bloom">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="theme-color" content="#0b0b13">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${origin + path}">
    <link rel="alternate" hreflang="en" href="${origin + enPath}">
    <link rel="alternate" hreflang="id" href="${origin + idPath}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${origin + media}/cover-1440.webp">
    <meta property="og:url" content="${origin + path}">
    <link rel="icon" href="/vanoworship-favicon.ico">
    <link rel="stylesheet" href="/vanoworship/store/store.css">
  </head>
  <body class="${product ? 'product' : 'store'}">
    <header class="wrap">
      <nav><a class="brand" href="${home}">${mark}VanoWorship</a><a class="store-link" href="${home}store/">Store</a></nav>
      <div class="language"><a href="${enPath}" lang="en" ${!id?'aria-current="page"':''}>EN</a>
        <a href="${idPath}" lang="id" ${id?'aria-current="page"':''}>ID</a></div>
    </header>
    ${product ? `<div class="wrap"><a class="back" href="${home}store/">${icon(ArrowLeft,16)} ${t('Back to store','Kembali ke Store')}</a></div>` : ''}
    ${product ? detail : catalog}
    <dialog id="cinema" aria-labelledby="now">
      ${close}
      <h2 id="now" aria-live="polite">Midnight Bloom</h2>
      <video playsinline controls preload="none"></video>
      <p role="alert" hidden>${t('Unable to play. Try another preview.','Video gagal diputar. Coba pratinjau lain.')}</p>
      <div class="reel">
        ${['Trailer',...variants.map(([name]) => name)].map(name => `<button>${name}</button>`).join('')}
      </div>
    </dialog>
    <script type="module" src="/vanoworship/store/product.js"></script>
    <footer class="wrap"><span>© 2026 VanoWorship</span><a href="mailto:${email}">${t('Contact','Kontak')} ${icon(ArrowUpRight,16)}</a></footer>
  </body>
</html>`
}
