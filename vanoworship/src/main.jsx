import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown, ArrowDownRight, ArrowUp, ArrowUpRight, BookOpen, Camera,
  Coffee, Download, Film, Heart, Image, Instagram, Layers3, Mail, Menu, Monitor,
  Pause, Play, Plus, QrCode, Radio, X, ZoomIn,
} from 'lucide-react'
import { content, download, profileHref, providers } from './content'
import { recordings, posters, images } from './media'
import { useStage } from './stage'
import { useStageLoader } from '../../shared/useStageLoader'
import '@fontsource/instrument-serif/latin-400-italic.css'
import 'lenis/dist/lenis.css'
import './style.css'
import './responsive.css'

const mediaQuery = matchMedia('(prefers-reduced-motion: reduce)')
const singleColumn = matchMedia('(max-width: 760px), (max-aspect-ratio: 9/10)')
const initialLanguage = () => {
  if (document.documentElement.lang === 'id') return 'id'
  if (/\/vanoworship\/id(?:\/|$)/i.test(location.pathname)) return 'id'
  return new URLSearchParams(location.search).get('lang') === 'id' ? 'id' : 'en'
}
const specIcons = [Layers3, BookOpen, Monitor, Camera, Radio]
const sections = ['overview','features','faq']

function Mark({metal}) {
  return <svg aria-hidden="true" className="mark" viewBox="0 0 6 4" fill={metal?'url(#silver)':'currentColor'}>
    {metal && <defs><linearGradient id="silver" x2="85%" y2="90%">
      <stop stopColor="#888"/><stop offset=".32" stopColor="white"/>
      <stop offset=".44" stopColor="#eee"/><stop offset=".84" stopColor="#222"/>
      <stop offset="1" stopColor="#999"/>
    </linearGradient></defs>}
    <path d="M0 0Q.42 0 .71.29T1 1V2.5a.5.5 0 0 0 1 0V1a1 1 0 0 1 1-1v.5c0 .64.92.67 1 .07C4.08 1.17 5 1.14 5 .5V0h1v3a1 1 0 0 1-1 1 1 1 0 0 0-2 0H1a1 1 0 0 1-1-1Z"/>
  </svg>
}

function Install({t, compact}) {
  return <a className={compact ? 'pill compact' : 'pill'} href={download} download aria-label={compact?t.topDownloadAria:undefined}>
    {!compact && <svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
      <path d="M0 0h9.35v9.35H0zm10.65 0H20v9.35h-9.35zM0 10.65h9.35V20H0zm10.65 0H20V20h-9.35z"/>
    </svg>}
    <span>{compact ? t.topDownloadLabel : t.install}</span>
    {compact && <Download size={16}/>}
  </a>
}

function Header({t, changeLanguage, support}) {
  const [open,setOpen] = useState(false)
  const toggle = useRef(null)
  useEffect(() => {
    if (!open) return
    document.querySelector('#nav a').focus({preventScroll:true})
    const escape = e => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    const outside = e => { if (!e.target.closest('header')) setOpen(false) }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return () => {
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('keydown',escape)
    }
  },[open])
  return <header className={open ? 'open' : ''} onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }}>
    <div className="bar wrap">
      <a href="#overview" className="brand" onClick={() => setOpen(false)}><Mark/>VanoWorship<span className="brand-ver">v2.0.0</span></a>
      <nav id="nav" aria-label={t.menu} onClick={() => setOpen(false)}>
        {sections.map((s,i) => <a key={s} href={'#'+s}>{t.nav[i]}</a>)}
        <button onClick={support}>{t.nav[3]}<ArrowUpRight size={14}/></button>
      </nav>
      <div className="utilities">
        <div className="langs" role="group" aria-label={t.switcherAria}>
          {['en','id'].map(l => <button key={l} lang={l} aria-pressed={l===t.langCode}
            onClick={() => changeLanguage(l)}>{l.toUpperCase()}</button>)}
        </div>
        <Install compact t={t}/>
        <button ref={toggle} className="menu" aria-expanded={open} aria-controls="nav"
          aria-label={t.menu} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      </div>
    </div>
  </header>
}

function StageArt() {
  return <div className="stage-art" aria-hidden="true">
    <div className="haze"/>
    <canvas className="light"/>
    <div className="object">
      <div className="object-scroll">
        <div className="sculpture"><canvas className="chrome"/><Mark metal/></div>
      </div>
    </div>
  </div>
}

function Empty({label, video}) {
  const Icon = video ? Film : Image
  return <div className="vacant">
    <div><Icon size={25} strokeWidth={1.25}/><span>{label}</span></div>
  </div>
}

function Screens({t, moving}) {
  const pair = useRef(null)
  const [playing,play] = useState(false)
  const hasMedia = Object.values(recordings).some(Boolean)
  useEffect(() => {
    const videos = [...pair.current.querySelectorAll('video')]
    if (!videos.length) return
    const observer = new IntersectionObserver(([entry]) => play(entry.isIntersecting && moving))
    observer.observe(pair.current)
    return () => observer.disconnect()
  },[moving])
  useEffect(() => {
    const videos = [...pair.current.querySelectorAll('video')]
    const update = () => videos.forEach(v => playing && !document.hidden ? v.play().catch(() => play(false)) : v.pause())
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange',update)
  },[playing])
  return <div id="screens" className="screens wrap" ref={pair}>
    {Object.entries(recordings).map(([id,src],i) => <figure key={id}>
      <figcaption><span>{t.views[i]}</span><span>0{i+1}</span></figcaption>
      {src ? <video src={src} poster={posters[id]} muted playsInline loop preload="none" aria-label={t.views[i]}/>
        : <Empty label={t.video+' 0'+(i+1)} video/>}
      <p>{t.cues[i]}</p>
    </figure>)}
    {hasMedia && <button className="round playback" aria-label={playing?t.pause:t.play}
      onClick={() => play(!playing)}>{playing ? <Pause/> : <Play/>}</button>}
  </div>
}

function Hero({t, moving}) {
  const {hero} = t
  return <section id="overview" aria-labelledby="title">
    <div className="hero">
      <StageArt/>
      <div className="wrap billboard">
        <a className="version-tag" href="#download">
          <span className="version-dot" aria-hidden="true"/>
          <strong>v2.0.0</strong>
          <span className="version-sep" aria-hidden="true"/>
          <span>{t.versionTag}</span>
        </a>
        <h1 id="title">{[hero.line1,hero.line2,hero.line3Em].map((line,i) =>
          <span className="line" key={i}><span>{i===2 ? <em>{line}</em> : line}</span>{' '}</span>)}</h1>
        <p>{t.intro}</p>
        <div className="actions"><Install t={t}/>
          <a href="#features" className="link">{t.explore}<ArrowDownRight size={19}/></a>
        </div>
      </div>
      <div className="cue wrap">
        <a href="#screens"><ArrowDown size={19}/>{t.scroll}</a>
      </div>
    </div>
    <Screens t={t} moving={moving}/>
  </section>
}

function ScrubRun({text, offset}) {
  const words = text.split(' ')
  let index = offset
  return <span style={{display:'contents'}}>
    {words.map((word,wi) => {
      const el = <span key={wi} className="scrub-word">
        {Array.from(word, (ch,ci) => <span key={ci} className="scrub-char" data-idx={index++}>{ch}</span>)}
      </span>
      if (wi === words.length - 1) return el
      index++
      return <React.Fragment key={wi}>{el}{' '}</React.Fragment>
    })}
  </span>
}

function Statement({t, moving}) {
  const headingRef = useRef(null)
  const totalChars = t.message.length + 1 + t.promise.length

  useLayoutEffect(() => {
    const el = headingRef.current
    if (!el) return
    const chars = [...el.querySelectorAll('.scrub-char')]
    if (!moving) {
      chars.forEach(c => { c.style.opacity = '1' })
      return
    }
    const minOp = 0.22
    const charWindow = 0.22
    const span = 1 - charWindow
    const paint = p => {
      for (const c of chars) {
        const idx = Number(c.dataset.idx)
        const ratio = totalChars > 1 ? idx / (totalChars - 1) : 0
        const start = ratio * span
        const pos = Math.min(1, Math.max(0, (p - start) / charWindow))
        c.style.opacity = (minOp + (1 - minOp) * pos).toFixed(3)
      }
    }
    paint(0)
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 84%',
      end: 'bottom 48%',
      scrub: 0.35,
      onUpdate: self => paint(self.progress),
      onRefresh: self => paint(self.progress),
    })
    return () => st.kill()
  },[moving, t.message, t.promise, totalChars])

  return <section className="statement wrap" aria-label="VanoWorship">
    <h2 ref={headingRef}>
      <span className="sr-only">{t.message} {t.promise}</span>
      <span aria-hidden="true">
        <ScrubRun text={t.message} offset={0}/>{' '}
        <em><ScrubRun text={t.promise} offset={t.message.length + 1}/></em>
      </span>
    </h2>
    <ul>{t.statement.specs.map(({id,label},i) => {
      const Icon=specIcons[i]
      return <li key={id}><Icon size={20} strokeWidth={1.55}/>{label}</li>
    })}</ul>
  </section>
}

function Features({t,inspect}) {
  const [stacked,setStacked] = useState(singleColumn.matches)
  const [selected, select] = useState(0)
  const chosen = useRef(null)
  useEffect(() => {
    const update = () => setStacked(singleColumn.matches)
    singleColumn.addEventListener('change',update)
    return () => singleColumn.removeEventListener('change',update)
  },[])
  useLayoutEffect(() => {
    const row = chosen.current
    if (!row) return
    const rect = row.getBoundingClientRect()
    if (rect.top < 82 || rect.bottom > innerHeight) row.scrollIntoView({block:'start'})
    chosen.current = null
  },[selected])
  const feature = t.features.slots[selected]
  const src = images[feature.id]
  const preview = <div className="slide-stage"><figure className="slide" key={selected}>
    {src ? <button onClick={() => inspect(feature)}><img src={src} alt={feature.label}/><ZoomIn/></button>
      : <Empty label={t.image+' 0'+(selected+1)}/>}
    <figcaption><span>{feature.title}</span><span>0{selected+1} / 09</span></figcaption>
  </figure></div>
  return <section className="features" id="features" aria-labelledby="features-title">
    <div className="wrap">
      <div className="section-head">
        <h2 id="features-title">{t.featuresTitle[0]}<br/><em>{t.featuresTitle[1]}</em></h2>
        <p>{t.lead}</p>
      </div>
      <div className="catalog">
        <div className="choices">
          {t.features.slots.map(({id,title,desc},i) => <div key={id} className="choice">
            <button aria-expanded={selected === i} aria-disabled={selected === i} aria-controls={id}
              onClick={event => {
                if (selected===i) return
                chosen.current = event.currentTarget.parentElement
                select(i)
              }}>
              <small>0{i+1}</small>{title}<ArrowUpRight size={20}/>
            </button>
            <div id={id} hidden={selected!==i}>
              <p>{id==='vj-studio'?t.vj:desc}</p>
              {stacked && selected===i && preview}
            </div>
          </div>)}
        </div>
        {!stacked && preview}
      </div>
    </div>
  </section>
}

function FAQ({t}) {
  const [active, setActive] = useState(null)
  return <section id="faq" className="faq wrap" aria-labelledby="faq-title">
    <h2 id="faq-title">{t.faq.titleStart}<br/><em>{t.faq.titleEm}</em></h2>
    <div>
      {t.faq.items.map(({id,q,a}) => <div className="answer" key={id}>
        <h3><button aria-expanded={id === active} aria-controls={'q-'+id}
          onClick={() => setActive(active === id ? null : id)}>{q}<Plus size={22}/></button></h3>
        <div id={'q-'+id} hidden={id !== active}><p>{id==='what'?t.about:a.replaceAll(' — ', ', ')}</p></div>
      </div>)}
    </div>
  </section>
}

function Footer({t,changeLanguage,support}) {
  const f = t.footer
  return <footer id="download">
    <canvas className="light" aria-hidden="true"/>
    <div className="wrap">
      <h2>{f.titleStart}<br/><em>{f.titleEm}</em></h2>
      <div className="actions">
        <Install t={t}/>
        <button className="link" onClick={support}><Heart size={17}/>{f.supportLabel}</button>
      </div>
      <p>{f.metaNote}</p>
      <div className="credits">
        <span>{f.footerLeft}</span>
        <a href={profileHref()}>{f.footerLink}<ArrowUpRight size={15}/></a>
        <button onClick={() => changeLanguage(t.langCode==='en'?'id':'en')}>{f.altLangLabel}</button>
        <a href="#overview">{t.back}<ArrowUp size={15}/></a>
      </div>
    </div>
  </footer>
}

function Modal({t,detail,close}) {
  const node = useRef(null)
  const d = t.dialogs
  useEffect(() => {
    const dialog = node.current
    dialog.showModal()
    return () => dialog.close()
  },[])
  return <dialog ref={node} className={detail.id ? 'expanded' : 'support'} aria-labelledby="modal-title"
    onClose={close} onClick={e => { if (e.target===node.current) node.current.close() }} data-lenis-prevent="">
    <div>
      <button className="round dismiss" onClick={() => node.current.close()} aria-label={d.dismiss}><X size={20}/></button>
      <h2 id="modal-title">{detail.label || d.supportTitle}</h2>
      {detail.id ? <img src={images[detail.id]} alt={detail.label}/> : <>
        <p>{d.supportBody}</p>
        {providers.map(([name,url,key],i) => <a key={name} href={url} target="_blank" rel="noreferrer">
          {i ? <Coffee/> : <QrCode/>}<span>{name}<small>{d[key]}</small></span><ArrowUpRight/>
        </a>)}
        <div className="social">
          <a href="https://www.instagram.com/edwardkatuuk/" target="_blank" rel="noreferrer"><Instagram size={17}/>Instagram</a>
          <a href="mailto:edward.katuuk@gmail.com"><Mail size={17}/>Email</a>
        </div>
      </>}
    </div>
  </dialog>
}

function App() {
  const [lang,setLang] = useState(initialLanguage)
  const [moving,setMoving] = useState(!mediaQuery.matches)
  const [modal,setModal] = useState(null)
  const support = () => setModal({})
  const t = content[lang]
  const changeLanguage = next => {
    const url = new URL(location.href)
    if (/\/vanoworship(?:\/id)?\/?$/i.test(url.pathname)) {
      url.pathname = next === 'id' ? '/vanoworship/id/' : '/vanoworship/'
      url.searchParams.delete('lang')
    } else {
      if (next === 'id') url.searchParams.set('lang','id')
      else url.searchParams.delete('lang')
    }
    history.replaceState(null,'',url)
    setLang(next)
  }
  useStageLoader(true, 1)
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.seo.title
    document.querySelector('[name=description]').content = t.seo.description
  },[lang,t])
  useEffect(() => {
    const reset = () => setMoving(!mediaQuery.matches)
    mediaQuery.addEventListener('change',reset)
    return () => mediaQuery.removeEventListener('change',reset)
  },[])
  useStage(moving)
  return <div className={moving?'live':'still'}>
    <a className="skip" href="#main">{t.skip}</a>
    <Header {...{t,changeLanguage,support}}/>
    <main id="main">
      <Hero t={t} moving={moving}/>
      <Statement t={t} moving={moving}/>
      <Features t={t} inspect={setModal}/>
      <FAQ t={t}/>
    </main>
    <Footer {...{t,changeLanguage,support}}/>
    {modal && <Modal t={t} detail={modal} close={() => setModal(null)}/>}
  </div>
}
createRoot(document.getElementById('root')).render(<App/>)
