import { Clapperboard, Download, Gift, Monitor, Play, Repeat } from 'lucide-react'
import { icon } from '../src/brand.js'

const media = '/vanoworship/prism-praise'
const checkout = 'https://lynk.id/vanoworship/n2n2owlqgweg/checkout'
export const prismLoops = [
  'Starlight', 'Golden Halo', 'Orbit', 'Radiant Hills', 'First Light', 'Prism Praise', 'Cathedral',
]

export function prismDetail(t) {
  const free = t('Free', 'Gratis')
  const description = t(
    'Start with a cross under the stars. Bring in golden rings, waves of color and walls of light as the music builds.',
    'Mulai dengan salib di bawah langit berbintang. Saat pujian makin meriah, tambahkan lingkaran emas, gelombang warna, dan dinding cahaya.'
  )
  const badge = `<div class="special">${icon(Gift,18)} ${free} · Motion Background Pack</div>`
  return `
    <main>
      <div class="showcase wrap">
        <div class="heading">
          ${badge}
          <h1>Prism <span>Praise</span></h1>
        </div>
        <video class="hero-preview" src="${media}/preview.mp4" poster="${media}/cover-768.webp"
          width="960" height="540" autoplay muted loop playsinline controls
          aria-label="${t('Prism Praise trailer','Trailer Prism Praise')}"></video>
        <div class="purchase">
          <p>${description}</p>
          <div class="actions">
            <a class="cta" href="${checkout}">${icon(Download,18)} ${t('Free download','Unduh gratis')}</a>
            <button class="watch" data-video="preview">${icon(Play,16)} Trailer <small>0:50</small></button>
          </div>
          <small class="digital">${t('Free via Lynk · 21 MP4 files · ZIP · 1.97 GB','Gratis lewat Lynk · 21 MP4 · ZIP · 1,97 GB')}</small>
        </div>
      </div>
      <ul class="specs wrap">
        <li>${icon(Repeat,27)}<div>${t('7 seamless loops','7 video loop')}<small>${t('25 seconds each','25 detik per video')}</small></div></li>
        <li>${icon(Monitor,27)}<div>${t('3 resolutions','3 resolusi')}<small>Full HD &amp; Ultrawide</small></div></li>
        <li>${icon(Clapperboard,27)}<div>MP4 · H.264<small>30 fps · ${t('Silent','Tanpa audio')}</small></div></li>
      </ul>
      <section class="previews wrap" id="loops">
        <div class="eyebrow">Prism Praise</div>
        <h2>${t('Preview all seven loops','Coba ketujuh video')}</h2>
        <div class="gallery">
          ${prismLoops.map((name, i) => {
            const file = String(i + 1).padStart(2, '0')
            return `<button data-video="${file}" data-title="${name}" aria-label="${t('Play','Putar')} · ${name}">
              <span class="still">
                <img width="480" height="135" src="${media}/${file}.webp" alt="" loading="lazy">
                <span>${icon(Play,17)}</span>
              </span>
              <span class="caption">${name} <small>0:25</small></span>
            </button>`
          }).join('')}
        </div>
      </section>
      <section class="info wrap">
        <h2>${t('Using the pack', 'Cara pakai')}</h2>
        <div>
          <p>${t('Extract the ZIP and open Preview.html to compare all seven loops. Choose the folder that matches your screen, then import the MP4 files into VanoWorship.',
            'Ekstrak ZIP dan buka Preview.html untuk melihat ketujuh video. Pilih folder yang sesuai dengan ukuran layar, lalu impor file MP4 ke VanoWorship.')}</p>
          <p class="note">1920 × 1080 &nbsp; / &nbsp; 2520 × 1080 &nbsp; / &nbsp; 3840 × 1080</p>
        </div>
      </section>
    </main>`
}
