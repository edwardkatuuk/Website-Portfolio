import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Coffee, Download, Heart, Instagram, Mail, MonitorDown, QrCode, X } from 'lucide-react';
import {
  AnimatePresence,
  domMax,
  LazyMotion,
  m,
  MotionConfig,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import logoNew from '../Assets/logo-vanoworship-new.webp';
import desktopBg from '../Assets/hero-bg-desktop.webp';
import mobileBg from '../Assets/hero-bg-mobile.webp';
import videoPanel1 from '../Assets/video-panel-1.webm';
import videoPanelOutput from '../Assets/video-panel-output.webm';
import videoPoster1 from '../Assets/video-panel-1-poster.webp';
import videoPosterOutput from '../Assets/video-panel-output-poster.webp';
import LightRays from './LightRays';
import './styles.css';
import { ValleyAndShowcase } from './Showcase';
import { copy } from './locales';
import { useHeroVideos } from './useHeroVideos';
import { useStageLoader } from '../../shared/useStageLoader';

const downloadUrl =
  import.meta.env.VITE_DOWNLOAD_URL ||
  'https://github.com/edwardkatuuk/Website-Portfolio/releases/download/Installer_VanoWorship/VanoWorship-1.0.0-Setup.exe';

const EASE_OUT = [0.23, 1, 0.32, 1];

function detectInitialLang() {
  if (typeof document !== 'undefined' && document.documentElement.lang === 'id') return 'id';
  if (typeof window !== 'undefined' && /\/vanoworship\/id(?:\/|$)/i.test(window.location.pathname)) return 'id';
  return 'en';
}

function detectIdRoute() {
  return typeof window !== 'undefined' && /\/vanoworship\/id(?:\/|$)/i.test(window.location.pathname);
}

function ActionDialog({ dialogRef, id, title, closeLabel, Icon, children }) {
  return (
    <dialog
      ref={dialogRef}
      className="action-dialog"
      aria-labelledby={`${id}-title`}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="dialog-panel">
        <form method="dialog" className="dialog-close">
          <button type="submit" aria-label={closeLabel}>
            <X size={18} aria-hidden="true" />
          </button>
        </form>
        <span className="dialog-icon">
          <Icon size={20} aria-hidden="true" />
        </span>
        <h2 id={`${id}-title`}>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}

function waitFrames(count) {
  return new Promise(resolve => {
    let remaining = count;
    const step = () => {
      if (--remaining <= 0) resolve();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function LandingPage() {
  const heroRef = useRef(null);
  const heroImageRef = useRef(null);
  const logoImageRef = useRef(null);
  const videoStageRef = useRef(null);
  const mainPanelRef = useRef(null);
  const outputPanelRef = useRef(null);
  const video1Ref = useRef(null);
  const video2Ref = useRef(null);
  const supportDialog = useRef(null);
  const downloadDialog = useRef(null);
  const mountedAtRef = useRef(performance.now());

  const [isIdRoute] = useState(detectIdRoute);
  const [lang, setLang] = useState(detectInitialLang);
  const [fontsReady, setFontsReady] = useState(false);
  const [imagesReady, setImagesReady] = useState(false);
  const [raysReady, setRaysReady] = useState(false);
  const [siteReady, setSiteReady] = useState(false);
  const [headlineSettled, setHeadlineSettled] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(max-width: 760px), (max-aspect-ratio: 1/1)').matches ?? false)
  );

  const prefersReducedMotion = useReducedMotion();
  const [mainVideoLoading, outputVideoLoading] = useHeroVideos(videoStageRef, video1Ref, video2Ref, siteReady);
  const handleDownloadFallback = useCallback(() => downloadDialog.current?.showModal(), []);
  const handleOpenSupport = useCallback(() => supportDialog.current?.showModal(), []);

  // Scroll progress across the Hero -> Parallax Ridge overlap transition
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.55,
  });

  // Hero mountain background subtle depth drift
  const bgY = useTransform(smoothScroll, [0, 1], [0, 110]);
  const bgScale = useTransform(smoothScroll, [0, 1], [1.02, 1.09]);
  const bgTransform = useMotionTemplate`translate3d(0, ${bgY}px, 0) scale(${bgScale})`;

  // Main Video Panel gently stays clear when centered (~0.34), then sinks deeply beneath ascending ridge on further scroll
  const panelY = useTransform(smoothScroll, [0, 0.34, 1], [0, 18, 156]);
  const panelScale = useTransform(smoothScroll, [0, 0.34, 1], [1, 0.99, 0.945]);
  const panelTransform = useMotionTemplate`translate3d(0, ${panelY}px, 0) scale(${panelScale})`;

  // Output Video Panel tracks with stepped multi-plane depth behind the rising mountain curtain
  const outY = useTransform(smoothScroll, [0, 0.34, 1], [0, 12, 114]);
  const outScale = useTransform(smoothScroll, [0, 0.34, 1], [1, 0.992, 0.96]);
  const outTransform = useMotionTemplate`translate3d(0, ${outY}px, 0) scale(${outScale})`;

  const handleRaysReady = useCallback(() => setRaysReady(true), []);

  const handleSelectLang = useCallback(
    nextLang => {
      if (nextLang === lang) return;
      setHeadlineSettled(false);
      setLang(nextLang);
    },
    [lang]
  );

  const trackPanelSpotlight = useCallback((elRef, e) => {
    if (e.pointerType === 'touch') return;
    const el = elRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--mx', `${px.toFixed(1)}%`);
    el.style.setProperty('--my', `${py.toFixed(1)}%`);
  }, []);

  const t = copy[lang] || copy.en;
  const completedStages = [fontsReady, imagesReady, raysReady].filter(Boolean).length;
  const bootProgress = siteReady ? 1 : Math.max(0.22, completedStages / 3);
  useStageLoader(siteReady, bootProgress);

  useLayoutEffect(() => {
    if (!siteReady || !window.location.hash) return;
    const navigation = performance.getEntriesByType('navigation')[0];
    if (navigation && navigation.type !== 'navigate') return;

    // The browser may have already scrolled to the prerendered copy before React replaced it.
    let anchor = window.location.hash.slice(1);
    try {
      anchor = decodeURIComponent(anchor);
    } catch {}
    document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' });
  }, [siteReady]);

  useEffect(() => {
    document.documentElement.lang = t.langCode;
    if (t.seo?.title) document.title = t.seo.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && t.seo?.description) descMeta.setAttribute('content', t.seo.description);
  }, [t]);

  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 760px), (max-aspect-ratio: 1/1)');
    if (!mq) return undefined;
    const sync = () => setIsCompact(mq.matches);
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      entries => {
        setHeroInView(entries.some(entry => entry.isIntersecting));
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    const criticalImages = [logoImageRef.current, heroImageRef.current];

    (document.fonts?.ready || Promise.resolve()).then(
      () => {
        if (active) setFontsReady(true);
      },
      () => {
        if (active) setFontsReady(true);
      }
    );

    Promise.allSettled(criticalImages.map(image => image?.decode?.())).then(() => {
      if (active) setImagesReady(true);
    });

    const fallbackTimer = setTimeout(() => {
      if (active) setSiteReady(true);
    }, 950);

    return () => {
      active = false;
      clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    if (siteReady || !(fontsReady && imagesReady && raysReady)) return;
    let active = true;
    const minCalmDwell = prefersReducedMotion ? 40 : 120;
    const elapsed = performance.now() - mountedAtRef.current;
    const delayMs = Math.max(0, minCalmDwell - elapsed);

    const dwellTimer = setTimeout(() => {
      if (!active) return;
      waitFrames(prefersReducedMotion ? 1 : 2).then(() => {
        if (active) setSiteReady(true);
      });
    }, delayMs);

    return () => {
      active = false;
      clearTimeout(dwellTimer);
    };
  }, [siteReady, fontsReady, imagesReady, raysReady, prefersReducedMotion]);

  const supportOptions = [
    { name: 'Saweria', detail: t.dialogs.saweriaDetail, url: 'https://saweria.co/EdwardKatuuk', Icon: QrCode },
    { name: 'Ko-fi', detail: t.dialogs.kofiDetail, url: 'https://ko-fi.com/edwardkatuuk', Icon: Coffee },
  ];

  return (
    <div className="vanoworship-page" inert={!siteReady}>
      {/* Top-Right Language Switcher + Instant Download Pill */}
      <div className="vw-top-controls" data-ready={siteReady}>
        <nav className="lang-switcher" aria-label={t.switcherAria}>
          <button
            type="button"
            className={`lang-btn${lang === 'en' ? ' is-active' : ''}`}
            aria-pressed={lang === 'en'}
            onClick={() => handleSelectLang('en')}
          >
            ENG
          </button>
          <button
            type="button"
            className={`lang-btn${lang === 'id' ? ' is-active' : ''}`}
            aria-pressed={lang === 'id'}
            onClick={() => handleSelectLang('id')}
          >
            ID
          </button>
        </nav>

        {downloadUrl ? (
          <a
            className="vw-top-download"
            href={downloadUrl}
            download
            aria-label={t.topDownloadAria}
          >
            <Download size={14} strokeWidth={2.25} aria-hidden="true" />
            <span>{t.topDownloadLabel}</span>
          </a>
        ) : (
          <button
            type="button"
            className="vw-top-download"
            onClick={handleDownloadFallback}
            aria-label={t.topDownloadAria}
          >
            <Download size={14} strokeWidth={2.25} aria-hidden="true" />
            <span>{t.topDownloadLabel}</span>
          </button>
        )}
      </div>

      {/* HERO + OVERLAPPING VIDEO PANELS */}
      <main
        className="vw-hero"
        ref={heroRef}
        data-ready={siteReady}
        data-in-view={heroInView}
        aria-labelledby="hero-title"
      >
        {/* Atmospheric Mountain Stage + Volumetric Light Rays + Cinematic Bloom */}
        <div className="vw-hero-backdrop" aria-hidden="true">
          <m.div
            className="vw-hero-bg-motion"
            style={prefersReducedMotion ? undefined : { transform: bgTransform }}
          >
            <picture>
              <source media="(max-width: 760px), (max-aspect-ratio: 1/1)" srcSet={mobileBg} />
              <img
                ref={heroImageRef}
                className="vw-hero-bg-img"
                src={desktopBg}
                width="3840"
                height="2160"
                alt=""
                decoding="async"
                fetchPriority="high"
              />
            </picture>
          </m.div>

          <div className="vw-hero-beam-bloom" />
          <div className="vw-hero-horizon-glow" />
          <div className="vw-hero-scrim" />
        </div>

        <LightRays
          className="vw-hero-rays"
          active={siteReady && heroInView}
          onReady={handleRaysReady}
          raysOrigin="top-left"
          raysColor="#ffffff"
          raysSpeed={1}
          lightSpread={0.22}
          rayLength={2.2}
          tilt={-26}
          glow={1.1}
          haze={0.6}
          followMouse={false}
          mouseInfluence={0.1}
          raySharpness={0.15}
          cursorShadow={false}
          maxDevicePixelRatio={isCompact ? 1.25 : 2}
        />

        <div className="vw-hero-content">
          {/* Centered New VanoWorship Logo */}
          <m.div
            className="vw-hero-brand"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translate3d(0, -10px, 0) scale(0.96)' }
            }
            animate={
              siteReady
                ? { opacity: 1, transform: 'translate3d(0, 0px, 0) scale(1)' }
                : undefined
            }
            transition={{ duration: 0.72, ease: EASE_OUT }}
          >
            <img
              ref={logoImageRef}
              className="vw-brand-logo"
              src={logoNew}
              width="3840"
              height="1132"
              alt="VanoWorship"
              decoding="async"
              fetchPriority="high"
            />
          </m.div>

          {/* Centered Hero Headline + Subtitle with In/Out Language Morph */}
          <AnimatePresence mode="wait">
            <m.div
              key={`hero-copy-${lang}`}
              className="vw-hero-text"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(5px)' }}
              animate={siteReady ? { opacity: 1, filter: 'blur(0px)' } : undefined}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(5px)' }}
              transition={{ duration: 0.34, ease: EASE_OUT }}
            >
              <h1 id="hero-title" className="vw-hero-headline">
                <span className="vw-sr-only">{t.hero.srTitle}</span>
                <span className={`vw-line-mask${headlineSettled ? ' is-settled' : ''}`} aria-hidden="true">
                  <m.span
                    className="vw-line-inner"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0, 105%, 0)' }}
                    animate={siteReady ? { opacity: 1, transform: 'translate3d(0, 0%, 0)' } : undefined}
                    transition={{ duration: 0.78, delay: 0.08, ease: EASE_OUT }}
                  >
                    {t.hero.line1}
                  </m.span>
                </span>
                <span className={`vw-line-mask${headlineSettled ? ' is-settled' : ''}`} aria-hidden="true">
                  <m.span
                    className="vw-line-inner"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0, 105%, 0)' }}
                    animate={siteReady ? { opacity: 1, transform: 'translate3d(0, 0%, 0)' } : undefined}
                    transition={{ duration: 0.82, delay: 0.16, ease: EASE_OUT }}
                  >
                    {t.hero.line2}
                  </m.span>
                </span>
                <span className={`vw-line-mask is-serif-line${headlineSettled ? ' is-settled' : ''}`} aria-hidden="true">
                  <m.span
                    className="vw-line-inner vw-serif-bloom"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0, 105%, 0)' }}
                    animate={siteReady ? { opacity: 1, transform: 'translate3d(0, 0%, 0)' } : undefined}
                    transition={{ duration: 0.88, delay: 0.25, ease: EASE_OUT }}
                    onAnimationComplete={() => {
                      if (siteReady) setHeadlineSettled(true);
                    }}
                  >
                    <em>{t.hero.line3Em}</em>
                  </m.span>
                </span>
              </h1>

              <m.p
                className="vw-hero-subtitle"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, transform: 'translate3d(0, 16px, 0)' }
                }
                animate={
                  siteReady
                    ? { opacity: 1, transform: 'translate3d(0, 0px, 0)' }
                    : undefined
                }
                transition={{ duration: 0.82, delay: 0.34, ease: EASE_OUT }}
              >
                {t.hero.desc1}
                <br className="vw-br-desktop" /> {t.hero.desc2} <em>{t.hero.descEm}</em>
              </m.p>
            </m.div>
          </AnimatePresence>

          {/* Overlapping Video Panels Stage (Recedes subtly behind Mountain Ridge Curtain on scroll) */}
          <m.div
            ref={videoStageRef}
            className="vw-video-stage"
            style={
              prefersReducedMotion
                ? undefined
                : { transform: panelTransform }
            }
          >
            <div className="vw-video-ambient-bloom" aria-hidden="true" />

            {/* Main Operator Studio Video Panel (Video 1) */}
            <m.div
              ref={mainPanelRef}
              className="vw-video-panel-main"
              onPointerMove={e => trackPanelSpotlight(mainPanelRef, e)}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translate3d(0, 34px, 0) scale(0.965)', filter: 'blur(6px)' }
              }
              animate={
                siteReady
                  ? { opacity: 1, transform: 'translate3d(0, 0px, 0) scale(1)', filter: 'blur(0px)' }
                  : undefined
              }
              transition={{ duration: 0.92, delay: 0.42, ease: EASE_OUT }}
            >
              <video
                ref={video1Ref}
                className="vw-panel-video"
                data-src={videoPanel1}
                poster={videoPoster1}
                muted
                loop
                playsInline
                preload="auto"
                aria-label={t.hero.mainVideoAlt}
              />
              <div className={`vw-video-loader${mainVideoLoading ? '' : ' is-hidden'}`} aria-hidden={!mainVideoLoading}>
                <span className="vw-video-spinner" aria-hidden="true" />
                <span className="vw-video-loader-text">{t.hero.videoLoading}</span>
              </div>
              <div className="vw-panel-specular" aria-hidden="true" />
            </m.div>

            {/* Secondary Floating Synchronized Projector Output Video Panel (Video 2) */}
            <m.div
              className="vw-video-panel-output-wrap"
              style={prefersReducedMotion ? undefined : { transform: outTransform }}
            >
              <m.div
                ref={outputPanelRef}
                className="vw-video-panel-output"
                onPointerMove={e => trackPanelSpotlight(outputPanelRef, e)}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, transform: 'translate3d(0, 44px, 0) scale(0.94)', filter: 'blur(6px)' }
                }
                animate={
                  siteReady
                    ? { opacity: 1, transform: 'translate3d(0, 0px, 0) scale(1)', filter: 'blur(0px)' }
                    : undefined
                }
                transition={{ duration: 0.95, delay: 0.54, ease: EASE_OUT }}
              >
                <video
                  ref={video2Ref}
                  className="vw-panel-video"
                  data-src={videoPanelOutput}
                  poster={videoPosterOutput}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  aria-label={t.hero.outputVideoAlt}
                />
                <div className={`vw-video-loader is-compact${outputVideoLoading ? '' : ' is-hidden'}`} aria-hidden={!outputVideoLoading}>
                  <span className="vw-video-spinner" aria-hidden="true" />
                </div>
                <div className="vw-panel-specular" aria-hidden="true" />
              </m.div>
            </m.div>
          </m.div>
        </div>
      </main>

      {/* PARALLAX RIDGE CURTAIN + STATEMENT + 6 FEATURE SLOTS + FAQ + DOWNLOAD FOOTER */}
      <ValleyAndShowcase
        t={t}
        lang={lang}
        isIdRoute={isIdRoute}
        isCompact={isCompact}
        downloadUrl={downloadUrl}
        onDownloadFallback={handleDownloadFallback}
        onOpenSupport={handleOpenSupport}
      />

      {/* Support Dialog */}
      <ActionDialog
        dialogRef={supportDialog}
        id="support"
        title={t.dialogs.supportTitle}
        closeLabel={t.dialogs.dismiss}
        Icon={Heart}
      >
        <p>{t.dialogs.supportBody}</p>
        <ul className="support-options">
          {supportOptions.map(({ name, detail, url, Icon }) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <span className="provider-icon">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span>
                  <strong>{name}</strong>
                  <small>{detail}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="support-socials">
          <a href="https://www.instagram.com/edwardkatuuk/" target="_blank" rel="noopener noreferrer">
            <Instagram size={17} aria-hidden="true" /> Instagram
          </a>
          <a href="mailto:edward.katuuk@gmail.com">
            <Mail size={17} aria-hidden="true" /> Email
          </a>
        </div>
      </ActionDialog>

      {!downloadUrl && (
        <ActionDialog
          dialogRef={downloadDialog}
          id="download"
          title={t.dialogs.downloadTitle}
          closeLabel={t.dialogs.dismiss}
          Icon={MonitorDown}
        >
          <p>{t.dialogs.downloadBody}</p>
          <form method="dialog" className="dialog-footer">
            <button type="submit" className="button button-support">
              {t.dialogs.close}
            </button>
          </form>
        </ActionDialog>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <LazyMotion features={domMax}>
      <LandingPage />
    </LazyMotion>
  </MotionConfig>
);
