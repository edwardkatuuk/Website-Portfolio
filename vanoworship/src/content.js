import { copy } from './locales.js'

export const download = import.meta.env?.VITE_DOWNLOAD_URL ||
  'https://github.com/edwardkatuuk/Website-Portfolio/releases/download/v2.0.0/VanoWorship-2.0.0-Setup.exe'
export const profileHref = () => {
  if (typeof window === 'undefined') return '../'
  if (/\/vanoworship\/id(?:\/|$)/i.test(location.pathname)) return '../../'
  if (/\/vanoworship(?:\/|$)/i.test(location.pathname)) return '../'
  return 'https://www.edwardkatuuk.my.id/'
}
export const providers = [
  ['Saweria','https://saweria.co/EdwardKatuuk','saweriaDetail'],
  ['Ko-fi','https://ko-fi.com/edwardkatuuk','kofiDetail'],
]

export const content = {
  en: {
    ...copy.en,
    skip: 'Skip to content', nav: ['Overview','Features','FAQ','Support'], menu: 'Menu',
    versionTag: 'Latest Update',
    intro: 'Present lyrics, Scripture, and live video from one offline app built for worship teams.',
    install: 'Download for Windows', explore: 'Explore features', scroll: 'Scroll to explore',
    views: ['Operator view','Projector output'], video: 'Video', image: 'Image',
    cues: ['Choose the next verse while the current one stays on screen.', 'The congregation sees only the lyrics you send live.'],
    vj: 'Switch background loops mid-song without interrupting the lyrics on the projector or the stage monitor.',
    pause: 'Pause videos', play: 'Play videos',
    message: 'Every volunteer can run the full service from a single laptop. No account, subscription, or annual license.',
    about: 'VanoWorship is a free Windows app by Edward Katuuk for presenting lyrics, Bible verses, slides, and live video. Operators can send separate views to the congregation, stage confidence & Chords displays, and a livestream.',
    promise: 'Free for every church.',
    featuresTitle: ['Built for Sunday.', 'Everything included.'],
    lead: 'Select a tool to see how it works during a service.',
    back: 'Back to top',
    statement: {
      ...copy.en.statement,
      specs: [
        { id: 'anim', label: '40+ animations & .vwcanvas' },
        { id: 'bible', label: 'KJV & TB offline' },
        { id: 'stage', label: 'Stage & Chords View' },
        { id: 'cam', label: 'QR phone cam' },
        { id: 'ndi', label: 'Adaptive & 60 FPS NDI' },
      ],
    },
    features: {
      ...copy.en.features,
      slots: copy.en.features.slots.map(slot => {
        if (slot.id === 'lyric-animations') return {
          ...slot,
          title: 'Canvas, 40+ Animations & Export',
          desc: 'Design multi-layer slides with 40+ lyric animations and export Canvas Songs (.vwcanvas) so teams can share custom text animations made by others.',
          label: 'Canvas Song Designer & Animations',
        }
        if (slot.id === 'stage-presets') return {
          ...slot,
          title: 'Stage Display & Chords View',
          desc: 'Customize Stage View for lyrics, Scripture styling, clock, and timer—plus a dedicated Chords Display and QR phone chord editor for your worship band.',
          label: 'Stage Display & Chords View Settings',
        }
        if (slot.id === 'dual-display') return {
          ...slot,
          title: 'Adaptive Aspect Ratio & Displays',
          desc: 'Automatically adapts to any projector or LED aspect ratio with Fit, Stretch, or Fill framing, safe margins, and multi-monitor routing.',
          label: 'Adaptive Output & Display Routing',
        }
        if (slot.id === 'profile-packs') return {
          ...slot,
          title: 'Profiles, .vwcanvas & .vwpack Sync',
          desc: 'Isolate Sunday or youth services into clean profiles and export full .vwpack libraries or portable .vwcanvas songs to share across church laptops.',
          label: 'Profile Manager & Portable Export',
        }
        return slot
      }),
    },
    faq: {
      ...copy.en.faq,
      items: copy.en.faq.items.map(item => {
        if (item.id === 'stage-vj') return {
          ...item,
          a: 'Stage Display sends a customizable confidence feed to a spare monitor with live/next lyrics, tailored Stage Scripture typography, clock, timer, and stage messages. A dedicated Chords Display shows chord sheets for musicians (with QR phone editing), while Instant VJ Mode switches video loops with one click.',
        }
        return item
      }),
    },
  },
  id: {
    ...copy.id,
    skip: 'Langsung ke konten', nav: ['Beranda','Fitur','FAQ','Dukungan'], menu: 'Menu',
    versionTag: 'Pembaruan Terbaru',
    intro: 'Tampilkan lirik, ayat Alkitab, dan video langsung dari satu aplikasi offline untuk tim ibadah.',
    install: 'Unduh untuk Windows', explore: 'Jelajahi fitur', scroll: 'Gulir ke bawah',
    views: ['Layar operator','Output proyektor'], video: 'Video', image: 'Gambar',
    cues: ['Siapkan bait berikutnya sambil tetap menayangkan bait saat ini.', 'Jemaat hanya melihat lirik yang Anda tayangkan.'],
    vj: 'Ganti video latar di tengah lagu tanpa mengganggu lirik di proyektor atau monitor panggung.',
    pause: 'Jeda video', play: 'Putar video',
    message: 'Setiap anggota tim bisa menjalankan seluruh presentasi ibadah dari satu laptop. Tanpa akun, biaya langganan, atau lisensi tahunan.',
    about: 'VanoWorship adalah aplikasi Windows gratis buatan Edward Katuuk untuk menampilkan lirik, ayat Alkitab, slide, dan video langsung. Operator bisa mengatur tampilan terpisah untuk jemaat, Stage Display & Chords untuk tim panggung, serta siaran langsung.',
    promise: 'Gratis untuk setiap gereja.',
    featuresTitle: ['Untuk ibadah.', 'Semua fitur terbuka.'],
    lead: 'Pilih fitur untuk melihat kegunaannya selama ibadah.',
    back: 'Kembali ke atas',
    statement: {
      ...copy.id.statement,
      specs: [
        { id: 'anim', label: 'Ekspor .vwcanvas & animasi' },
        { id: 'bible', label: 'Alkitab TB & KJV' },
        { id: 'stage', label: 'Stage & Chords View' },
        { id: 'cam', label: 'Kamera HP QR' },
        { id: 'ndi', label: 'Adaptif & NDI 60 FPS' },
      ],
    },
    features: {
      ...copy.id.features,
      slots: copy.id.features.slots.map(slot => {
        if (slot.id === 'lyric-animations') return {
          ...slot,
          title: 'Kanvas, 40+ Animasi & Ekspor',
          desc: 'Susun slide multi-layer dengan 40+ animasi teks dan ekspor lagu Kanvas (.vwcanvas) agar animasi teks buatan orang lain bisa dibagikan ke sesama tim.',
          label: 'Desainer Lagu Kanvas & Animasi',
        }
        if (slot.id === 'stage-presets') return {
          ...slot,
          title: 'Stage Display & Chords View',
          desc: 'Atur Stage View dengan gaya ayat Alkitab khusus, jam, dan timer—ditambah layar Chords Display terpisah serta editor chord QR dari HP untuk pemusik.',
          label: 'Pengaturan Stage Display & Chords View',
        }
        if (slot.id === 'dual-display') return {
          ...slot,
          title: 'Rasio Adaptif & Multi-Display',
          desc: 'Menyesuaikan otomatis ke berbagai rasio layar proyektor maupun LED lewat mode Fit, Stretch, atau Fill, safe margin, dan pemilihan monitor.',
          label: 'Rasio Adaptif & Pengaturan Layar',
        }
        if (slot.id === 'profile-packs') return {
          ...slot,
          title: 'Profil, .vwcanvas & .vwpack',
          desc: 'Pisahkan jadwal ibadah per profil serta bagikan paket profil (.vwpack) maupun lagu Kanvas (.vwcanvas) beserta animasinya antar perangkat.',
          label: 'Pengelola Profil & Ekspor Lagu',
        }
        return slot
      }),
    },
    faq: {
      ...copy.id.faq,
      items: copy.id.faq.items.map(item => {
        if (item.id === 'stage-vj') return {
          ...item,
          a: 'Stage Display mengirim monitor panggung yang bisa dikustomisasi untuk lirik aktif/berikutnya, tipografi ayat Alkitab panggung, jam, timer, dan pesan panggung. Tersedia juga layar Chords Display khusus pemusik (lengkap dengan QR editor chord lewat HP), serta Mode VJ Instan untuk ganti video latar satu klik.',
        }
        return item
      }),
    },
  },
}
