import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown, ArrowDownRight, ArrowUp, ArrowUpRight, BookOpen, Camera,
  Coffee, Download, Film, Heart, Image, Instagram, Layers3, Mail, Menu, Monitor,
  Plus, QrCode, Radio, ShoppingBag, X, ZoomIn,
} from 'lucide-react'
import { content, download, profileHref, providers } from './content'
import { recordings, posters, images } from './media'
import { useStage } from './stage'
import { storePath } from '../store/bloom'
import { useStageLoader } from '../../shared/useStageLoader'
import '@fontsource/instrument-serif/latin-400-italic.css'
import 'lenis/dist/lenis.css'
import './style.css'
import './responsive.css'
import './eclipse.css'
import './arena.css'
import './store-panel.css'
import hall from '../Assets/arena/stage.webp'
import front from '../Assets/arena/front.webp'
import middle from '../Assets/arena/middle.webp'

const mediaQuery = matchMedia('(prefers-reduced-motion: reduce)')
const singleColumn = matchMedia('(max-width: 760px), (max-aspect-ratio: 9/10)')
const initialLanguage = () => {
  if (document.documentElement.lang === 'id') return 'id'
  if (/\/vanoworship\/id(?:\/|$)/i.test(location.pathname)) return 'id'
  return new URLSearchParams(location.search).get('lang') === 'id' ? 'id' : 'en'
}
const specIcons = [Layers3, BookOpen, Monitor, Camera, Radio]

function Mark() {
  return <svg aria-hidden="true" className="mark" viewBox="0 0 6 4" fill="currentColor">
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
      <a href="#overview" className="brand" onClick={() => setOpen(false)}><Mark/>VanoWorship<span className="brand-ver">v3.6.2</span></a>
      <nav id="nav" aria-label={t.menu} onClick={() => setOpen(false)}>
        <a href="#overview">{t.nav[0]}</a>
        <a href="#features">{t.nav[1]}</a>
        <a href={storePath(t.langCode)} data-section="#store"><ShoppingBag size={15}/> Store</a>
        <a href="#faq">{t.nav[2]}</a>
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

function Projection({t}) {
  const sentences = [...t.message.split(/(?<=\.) /), t.promise]
  const count = sentences.join(' ').split(' ').length
  let index = 0
  return <>
    <div className="cross-light" aria-hidden="true">
      <svg viewBox="0 0 124 200" role="img" focusable="false">
        <path fill="#999" d="M54 0h16l4 4v48h50v18H74v130H58l-4-4V70H4l-4-4V50h54Z"/>
        <path fill="white" d="M54 0h16v50h50v16H70v130H54V66H0V50h54Z"/>
      </svg>
    </div>
    <p className="projection">
      {sentences.map((sentence,i) => <span className="verse" key={i}>
        {sentence.split(' ').map((word,j) =>
          <React.Fragment key={j}>
            <span style={{'--at':index++ / (count-1)}}>{word}</span>{' '}
          </React.Fragment>)}
      </span>)}
    </p>
  </>
}

function StageArt({t,moving}) {
  const {hero} = t
  return <div className="auditorium">
    <div className="set">
      <img className="hall" src={hall} alt="" fetchPriority="high" />
      <div className="rig" aria-hidden="true">
        {[27.4,33.6,39.3,45.4,54.8,61,66.8,72.7].map((x,i) =>
          <i key={x} style={{left:x+'%', '--azimuth':(x-50)*1.8+'deg','--phase':(-i*.64)+'s'}}/>)}
      </div>
      <div className="videotron">
        <h1 id="title">{[hero.line1,hero.line2,hero.line3Em].map((line,i) =>
          <span className="line" key={i}><span>{i===2 ? <em>{line}</em> : line}</span>{' '}</span>)}</h1>
        {moving && <Projection t={t}/>}
      </div>
    </div>
    <div className="audience" aria-hidden="true">
      {[middle,front,middle,front].map((src,i) =>
        <div className={'row tier-'+i} key={i}>
          <img src={src} alt="" draggable="false"/>
          {i===3 && <img src={src} alt="" draggable="false"/>}
        </div>)}
    </div>
    <div className="vignette" aria-hidden="true"/>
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
  const [visible,setVisible] = useState(false)
  const playing = moving && visible
  useEffect(() => {
    const videos = [...pair.current.querySelectorAll('video')]
    if (!videos.length) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .08), {threshold:.08})
    observer.observe(pair.current)
    return () => observer.disconnect()
  },[])
  useEffect(() => {
    const videos = [...pair.current.querySelectorAll('video')]
    const [master, output] = videos
    const align = () => {
      if (!output || output.seeking || output.readyState < 2 || master.readyState < 2) return
      if (Math.abs(output.currentTime - master.currentTime) > .16) output.currentTime = master.currentTime
    }
    const update = () => videos.forEach(v => {
      if (!playing || document.hidden) return v.pause()
      v.play().catch(error => {
        if (error.name !== 'AbortError') videos.forEach(video => video.pause())
      })
    })
    update()
    master?.addEventListener('timeupdate',align)
    document.addEventListener('visibilitychange', update)
    return () => {
      master?.removeEventListener('timeupdate',align)
      document.removeEventListener('visibilitychange',update)
    }
  },[playing])
  return <div id="screens" className="screens wrap" ref={pair}>
    {Object.entries(recordings).map(([id,src],i) => <figure key={id}>
      <figcaption><span>{t.views[i]}</span><span>0{i+1}</span></figcaption>
      {src ? <video src={src} poster={posters[id]} muted playsInline loop preload="none" aria-label={t.views[i]}/>
        : <Empty label={t.video+' 0'+(i+1)} video/>}
      <p>{t.cues[i]}</p>
    </figure>)}
  </div>
}

function Hero({t, moving}) {
  return <section id="overview" aria-labelledby="title">
    <div className="walk">
    <div className="hero">
      <StageArt t={t} moving={moving}/>
      <div className="wrap billboard">
        <p>{t.intro}</p>
        <div className="actions"><Install t={t}/>
          <a href="#features" className="link">{t.explore}<ArrowDownRight size={19}/></a>
        </div>
      </div>
      <div className="cue wrap">
        <span className="scroll-hint"><span aria-hidden="true"><ArrowDown size={19}/></span>{t.scroll}</span>
        <a className="version-tag" href="#download">
          <strong>v3.6.2</strong><span>{t.versionTag}</span>
        </a>
      </div>
    </div>
    </div>
    {!moving && <p className="still-message wrap">{t.message} <em>{t.promise}</em></p>}
    <Screens t={t} moving={moving}/>
  </section>
}

function Specs({t}) {
  return <section className="statement wrap" aria-label="VanoWorship">
    <ul>{t.statement.specs.map(({id,label},i) => {
      const Icon=specIcons[i]
      return <li key={id}><Icon size={20} strokeWidth={1.55}/>{label}</li>
    })}</ul>
  </section>
}

function Features({t,inspect}) {
  const [stacked,setStacked] = useState(singleColumn.matches)
  const [frames,setFrames] = useState([{index:0,key:0}])
  const selected = frames.at(-1).index
  const chosen = useRef(null)
  function select(index) {
    setFrames(current => {
      const last = current.at(-1)
      const frame = {index,key:last.key+1}
      return mediaQuery.matches ? [frame] : [...current,frame]
    })
  }
  // Keep the previous pixels underneath until the incoming image is opaque.
  // A slow load or a second click may finish out of order.
  function settle(key) {
    setFrames(current => {
      const i = current.findIndex(frame=>frame.key===key)
      return i>0 ? current.slice(i) : current
    })
  }
  useEffect(() => {
    const update = () => setStacked(singleColumn.matches)
    singleColumn.addEventListener('change',update)
    return () => singleColumn.removeEventListener('change',update)
  },[])
  useLayoutEffect(() => {
    const row = chosen.current
    if (!row) return
    const rect = row.getBoundingClientRect()
    if (rect.top < 78 || rect.bottom > innerHeight) {
      row.scrollIntoView({block:stacked ? 'start' : 'nearest',behavior:mediaQuery.matches ? 'instant' : 'smooth'})
    }
    chosen.current = null
  },[selected,stacked])
  const feature = t.features.slots[selected]
  const src = images[feature.id]
  const preview = <div className="slide-stage"><div className="plate-stack"><figure className="slide">
    {src ? <button onClick={() => inspect(feature)} aria-label={feature.label}>
      {frames.map(({index,key},i) => <img key={key}
        src={images[t.features.slots[index].id]} alt="" loading={key===0?'lazy':'eager'}
        className={i>0?'incoming':''}
        onLoad={event=>event.currentTarget.dataset.ready='true'}
        onAnimationEnd={()=>settle(key)}/>)}
      <ZoomIn/>
    </button>
      : <Empty label={t.image+' 0'+(selected+1)}/>}
    <figcaption key={selected}><span>{feature.title}</span><span>0{selected+1} / 09</span></figcaption>
  </figure></div></div>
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

function StorePanel({t}) {
  const id = t.langCode === 'id'
  const bloom = storePath(t.langCode) + '#midnight-bloom'
  const panel = useRef(null)
  function rememberPanel(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    history.replaceState({...history.state, panelTop: panel.current.getBoundingClientRect().top}, '')
  }
  useLayoutEffect(() => {
    // On a cold Back navigation React replaces the shorter prerendered document.
    const {panelTop, ...state} = history.state || {}
    if (panelTop == null) return
    history.replaceState(state, '')
    if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
      window.scrollBy({top: panel.current.getBoundingClientRect().top - panelTop, behavior:'instant'})
    }
  }, [])
  return <section id="store" ref={panel} aria-labelledby="store-title">
    <div className="wrap store-panel">
      <a className="pack-cover" href={bloom} onClick={rememberPanel}>
        <img src="/vanoworship/bloom/cover-768.webp" alt="Midnight Bloom"
          srcSet="/vanoworship/bloom/cover-768.webp 768w, /vanoworship/bloom/cover-1440.webp 1440w"
          sizes="(max-width:850px) 90vw, 46vw" width="1440" height="810" loading="lazy" decoding="async"/>
      </a>
      <div>
        <span className="store-name"><ShoppingBag size={17}/> VanoWorship Store</span>
        <h2 id="store-title">Midnight Bloom</h2>
        <p>{id ? 'Dari langit berbintang hingga pesta kembang api. Empat latar video untuk ibadah Tahun Baru, dari Full HD hingga ultrawide.' :
          'From a quiet starry sky to a sky full of fireworks. Four looping backgrounds for New Year services, from Full HD to ultrawide.'}</p>
        <div className="actions">
          <a className="pill" href={bloom} onClick={rememberPanel}>{id ? 'Lihat di Store' : 'Explore in Store'}<ArrowUpRight size={18}/></a>
        </div>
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
    <div className="encore" aria-hidden="true"><img src={hall} alt=""/><img src={middle} alt=""/></div>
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
    const inspect = dialog.querySelector('.inspect')
    if (inspect) inspect.scrollLeft = (inspect.scrollWidth-inspect.clientWidth)/2
    return () => dialog.close()
  },[])
  return <dialog ref={node} className={detail.id ? 'expanded' : 'support'} aria-labelledby="modal-title"
    onClose={close} onClick={e => { if (e.target===node.current) node.current.close() }} data-lenis-prevent="">
    <div>
      <button className="round dismiss" onClick={() => node.current.close()} aria-label={d.dismiss}><X size={20}/></button>
      <h2 id="modal-title">{detail.label || d.supportTitle}</h2>
      {detail.id ? <div className="inspect" tabIndex={0} role="region" aria-label={detail.label}>
        <img src={images[detail.id]} alt={detail.label}/>
      </div> : <>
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
    // The two language routes have different depths. Preserve Vite's relative icon URLs.
    document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach(icon => {
      icon.setAttribute('href', icon.href)
    })
    history.replaceState(null,'',url)
    setLang(next)
  }
  useStageLoader(true, 1)
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.seo.title
    const desc = document.querySelector('[name=description]')
    if (desc) desc.content = t.seo.description
    const ogTitle = document.querySelector('[property="og:title"]')
    if (ogTitle) ogTitle.content = t.seo.title
    const ogDesc = document.querySelector('[property="og:description"]')
    if (ogDesc) ogDesc.content = t.seo.description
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
      <Specs t={t}/>
      <Features t={t} inspect={setModal}/>
      <StorePanel t={t}/>
      <FAQ t={t}/>
    </main>
    <Footer {...{t,changeLanguage,support}}/>
    {modal && <Modal t={t} detail={modal} close={() => setModal(null)}/>}
  </div>
}
createRoot(document.getElementById('root')).render(<App/>)
