import { lazy, memo, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  Film,
  Heart,
  Layers,
  LayoutGrid,
  Maximize2,
  Monitor,
  Music2,
  Play,
  QrCode,
  Radio,
  Sparkles,
  Video,
  WifiOff,
  X,
} from 'lucide-react';
import { copy } from './locales';
import { SpotlightSurface, TiltedStage3D } from './TiltedStage';
import panelWorkspaceImg from '../Assets/panels/panel-workspace.jpg';
import panelSongEditorImg from '../Assets/panels/panel-song-editor.jpg';
import panelCanvasMotionImg from '../Assets/panels/panel-canvas-motion.jpg';
import panelVjModeImg from '../Assets/panels/panel-vj-mode.jpg';
import panelStageDisplayImg from '../Assets/panels/panel-stage-display.jpg';
import panelLiveCameraImg from '../Assets/panels/panel-live-camera.jpg';
import panelSplitCamPptImg from '../Assets/panels/panel-split-cam-ppt.jpg';

const Topography = lazy(() => import('./Topography'));

// Paste your YouTube video URL or 11-char Video ID here when ready
// Example: 'https://www.youtube.com/watch?v=YOUR_VIDEO_ID'
const YOUTUBE_VIDEO_URL = import.meta.env.VITE_YOUTUBE_ID || '';

function extractYouTubeId(input) {
  const value = String(input || '').trim();
  if (!value) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;
  const match = value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : '';
}

const easeOutCubic = [0.22, 1, 0.36, 1];
const ANIM_LYRIC = 'Hallelujah';
const ANIM_CHARS = Array.from(ANIM_LYRIC);
const DEFAULT_STAGGER_S = 0.07;
const DOLLY_ZOOM = 0.14;

const ANIM_PRESETS = [
  {
    keyframe: 'vw-lyric-bounce-snap',
    duration: 2,
    ease: 'cubic-bezier(.23,1,.32,1)',
  },
  {
    keyframe: 'vw-lyric-fly-in-from-left',
    duration: 2,
    ease: 'cubic-bezier(.23,1,.32,1)',
  },
  {
    keyframe: 'vw-lyric-light-sweep-shimmer',
    duration: 2,
    ease: 'cubic-bezier(.23,1,.32,1)',
    accent: true,
  },
  {
    keyframe: 'vw-lyric-3d-camera-pull-back',
    duration: 2,
    ease: 'cubic-bezier(.16,1,.3,1)',
    blurRadius: 16,
    cameraScene: true,
  },
  {
    keyframe: 'none',
    duration: 4,
    ease: 'cubic-bezier(.16,1,.3,1)',
    blurRadius: 5,
  },
];

const featureIcons = {
  anim: Sparkles,
  dual: Layers,
  cam: QrCode,
  ndi: Radio,
  bible: BookOpen,
  offline: WifiOff,
};

const panelMedia = {
  workspace: { src: panelWorkspaceImg, width: 1024, height: 554, Icon: LayoutGrid },
  'song-editor': { src: panelSongEditorImg, width: 1024, height: 554, Icon: Music2 },
  'canvas-motion': { src: panelCanvasMotionImg, width: 1024, height: 553, Icon: Sparkles },
  'vj-mode': { src: panelVjModeImg, width: 1024, height: 555, Icon: Film },
  'stage-display': { src: panelStageDisplayImg, width: 1024, height: 554, Icon: Monitor },
  'live-camera': { src: panelLiveCameraImg, width: 1024, height: 555, Icon: Video },
  'split-cam-ppt': { src: panelSplitCamPptImg, width: 1024, height: 576, Icon: Columns2 },
};

const revealProps = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.08 },
  transition: { duration: 1.3, ease: easeOutCubic },
};

const stageDeckRevealProps = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.08 },
  transition: { duration: 1.3, delay: 0.14, ease: easeOutCubic },
};

const TopographyBackdrop = memo(function TopographyBackdrop({ dpr, onReady }) {
  return (
    <div className="vw-topography-wrap" aria-hidden="true">
      <div className="vw-topography-sticky">
        <Suspense fallback={null}>
          <Topography
            color="#143095"
            lineCount={22}
            lineWidth={0.8}
            elevation={1.1}
            foreground={0.7}
            tilt={32}
            speed={0.26}
            direction="forward"
            glow={0.95}
            depthOfField={0.36}
            fog={0.35}
            hoverEffect="light"
            clickEffect="pulse"
            scale={1.9}
            detail={0}
            morph={1}
            parallax={1}
            dpr={dpr}
            onReady={onReady}
          />
        </Suspense>
        <div className="vw-topography-fade" />
      </div>
    </div>
  );
});

function useHorizontalSwipe({ onNext, onPrev, reduceMotion = false }) {
  const dragElRef = useRef(null);
  const startRef = useRef(null);
  const lastSwipeAtRef = useRef(0);

  const resetDragVisual = useCallback(instant => {
    const el = dragElRef.current;
    if (!el) return;
    el.style.transition = instant ? '' : 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1)';
    el.style.transform = '';
    el.style.willChange = '';
  }, []);

  const onPointerDown = useCallback(event => {
    if (event.button > 0) return;
    startRef.current = {
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      axis: null,
    };
    const el = dragElRef.current;
    if (el) el.style.transition = 'none';
  }, []);

  const onPointerMove = useCallback(
    event => {
      const start = startRef.current;
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;

      if (!start.axis) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          start.axis = 'y';
          return;
        }
        if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          start.axis = 'x';
          if (!reduceMotion && dragElRef.current) {
            dragElRef.current.style.willChange = 'transform';
          }
        }
      }

      if (start.axis === 'x' && !reduceMotion && dragElRef.current) {
        const clamped = Math.max(-72, Math.min(72, dx * 0.45));
        dragElRef.current.style.transform = `translate3d(${clamped.toFixed(1)}px, 0, 0)`;
      }
    },
    [reduceMotion]
  );

  const finishSwipe = useCallback(
    event => {
      const start = startRef.current;
      startRef.current = null;
      if (!start || start.axis !== 'x') {
        resetDragVisual(true);
        return;
      }
      lastSwipeAtRef.current = performance.now();
      const dx = event.clientX - start.x;
      const dt = Math.max(1, lastSwipeAtRef.current - start.time);
      const velocity = Math.abs(dx) / dt;
      const committed = Math.abs(dx) >= 42 || (Math.abs(dx) >= 20 && velocity >= 0.35);

      if (committed) {
        resetDragVisual(true);
        if (dx < 0) onNext();
        else onPrev();
      } else {
        resetDragVisual(false);
      }
    },
    [onNext, onPrev, resetDragVisual]
  );

  const onPointerCancel = useCallback(() => {
    startRef.current = null;
    resetDragVisual(false);
  }, [resetDragVisual]);

  const wasRecentSwipe = useCallback(() => performance.now() - lastSwipeAtRef.current < 260, []);

  return {
    dragElRef,
    wasRecentSwipe,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finishSwipe,
      onPointerCancel,
    },
  };
}

const PanelTourBand = memo(function PanelTourBand({ t }) {
  const panels = t.panels.items;
  const [{ idx: activeIdx, dir: slideDir }, setPanelState] = useState({ idx: 0, dir: 1 });
  const bandRef = useRef(null);
  const quickLookRef = useRef(null);
  const preloadedRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  const activePanel = panels[activeIdx] ?? panels[0];
  const prevPanel = panels[(activeIdx - 1 + panels.length) % panels.length];
  const nextPanel = panels[(activeIdx + 1) % panels.length];
  const activeAsset = panelMedia[activePanel.id] ?? panelMedia.workspace;
  const ActiveIcon = activeAsset.Icon;

  const preloadAllPanels = useCallback(() => {
    if (preloadedRef.current) return;
    if (typeof navigator !== 'undefined' && navigator.connection?.saveData) return;
    preloadedRef.current = true;
    Object.values(panelMedia).forEach(({ src }) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, []);

  const selectPanel = useCallback(
    nextIndex => {
      preloadAllPanels();
      setPanelState(curr =>
        curr.idx === nextIndex
          ? curr
          : { idx: nextIndex, dir: nextIndex > curr.idx ? 1 : -1 }
      );
    },
    [preloadAllPanels]
  );

  const stepPanel = useCallback(
    delta => {
      preloadAllPanels();
      setPanelState(curr => ({
        idx: (curr.idx + delta + panels.length) % panels.length,
        dir: delta >= 0 ? 1 : -1,
      }));
    },
    [panels.length, preloadAllPanels]
  );

  const stepNext = useCallback(() => stepPanel(1), [stepPanel]);
  const stepPrev = useCallback(() => stepPanel(-1), [stepPanel]);

  const stageSwipe = useHorizontalSwipe({
    onNext: stepNext,
    onPrev: stepPrev,
    reduceMotion: Boolean(prefersReducedMotion),
  });

  const qlSwipe = useHorizontalSwipe({
    onNext: stepNext,
    onPrev: stepPrev,
    reduceMotion: Boolean(prefersReducedMotion),
  });

  const openQuickLook = useCallback(() => {
    if (stageSwipe.wasRecentSwipe()) return;
    preloadAllPanels();
    quickLookRef.current?.showModal();
  }, [stageSwipe, preloadAllPanels]);

  const handleTabKeyDown = useCallback(
    event => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepPrev();
      }
    },
    [stepNext, stepPrev]
  );

  useEffect(() => {
    const el = bandRef.current;
    if (!el || preloadedRef.current || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          preloadAllPanels();
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [preloadAllPanels]);

  useEffect(() => {
    const dialog = quickLookRef.current;
    if (!dialog) return undefined;
    const onKeyDown = event => {
      if (!dialog.open) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepPrev();
      }
    };
    dialog.addEventListener('keydown', onKeyDown);
    return () => dialog.removeEventListener('keydown', onKeyDown);
  }, [stepNext, stepPrev]);

  const enterOffset = slideDir >= 0 ? 22 : -22;

  return (
    <section ref={bandRef} className="vw-container vw-panels-band" aria-labelledby="panels-heading">
      <m.div className="vw-grid vw-showcase-top" {...revealProps}>
        <div className="vw-showcase-intro">
          <span className="vw-kicker">{t.panels.kicker}</span>
          <h2 id="panels-heading" className="vw-heading">
            {t.panels.titleStart} <em>{t.panels.titleEm}</em>
          </h2>
          <p className="vw-lead">{t.panels.lead}</p>
        </div>
      </m.div>

      <SpotlightSurface as="div" className="vw-panel-window" delay={0.12}>
        <div className="vw-panel-toolbar">
          <div className="vw-panel-chrome">
            <span className="vw-panel-counter">
              {activePanel.num} / {String(panels.length).padStart(2, '0')}
            </span>
            <span className="vw-mobile-swipe-badge" aria-hidden="true">
              {t.panels.swipeHint}
            </span>
          </div>

          <div
            className="vw-segmented-pills is-panel-nav"
            role="tablist"
            aria-label={t.panels.navAria}
          >
            {panels.map((item, idx) => {
              const Icon = panelMedia[item.id]?.Icon ?? LayoutGrid;
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`vw-segment-btn${selected ? ' is-active' : ''}`}
                  onClick={() => selectPanel(idx)}
                  onKeyDown={handleTabKeyDown}
                >
                  {selected && (
                    <m.span
                      layoutId="vw-panel-pill-thumb"
                      className="vw-segment-thumb"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 460, damping: 36 }
                      }
                      aria-hidden="true"
                    />
                  )}
                  <span className="vw-segment-label vw-panel-tab-label">
                    <Icon size={13} aria-hidden="true" />
                    <span>{item.shortTitle}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="vw-panel-controls">
            <button
              type="button"
              className="vw-glass-pill-btn"
              onClick={openQuickLook}
              aria-label={t.panels.expandAria}
            >
              <Maximize2 size={13} aria-hidden="true" />
              <span>{t.panels.expandLabel}</span>
            </button>
          </div>
        </div>

        <div className="vw-panel-body">
          <div className="vw-panel-stage-shell">
            <TiltedStage3D className="vw-panel-stage-3d" maxTilt={2.1}>
              <div className="vw-panel-stage" {...stageSwipe.handlers}>
                <button
                  type="button"
                  className="vw-panel-stage-trigger"
                  onClick={openQuickLook}
                  aria-label={t.panels.expandAria}
                >
                  <div ref={stageSwipe.dragElRef} className="vw-panel-swipe-track">
                    <m.img
                      key={activePanel.id}
                      className="vw-panel-shot"
                      data-fit={activePanel.id === 'split-cam-ppt' ? 'cover' : 'contain'}
                      src={activeAsset.src}
                      width={activeAsset.width}
                      height={activeAsset.height}
                      alt={activePanel.alt}
                      decoding="async"
                      draggable={false}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0.35, transform: `translate3d(${enterOffset}px, 0, 0)` }
                      }
                      animate={{ opacity: 1, transform: 'translate3d(0px, 0, 0)' }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.22,
                        ease: easeOutCubic,
                      }}
                    />
                  </div>
                  <div className="vw-video-glare" aria-hidden="true" />
                </button>
              </div>
            </TiltedStage3D>

            <div className="vw-mobile-pager" aria-label={t.panels.navAria}>
              <button
                type="button"
                className="vw-glass-icon-btn"
                onClick={stepPrev}
                aria-label={t.panels.prevAria}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>

              <div className="vw-pager-dots" role="tablist" aria-label={t.panels.navAria}>
                {panels.map((item, idx) => {
                  const selected = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`${t.panels.panelDotAria} ${item.num}: ${item.shortTitle}`}
                      className={`vw-pager-dot${selected ? ' is-active' : ''}`}
                      onClick={() => selectPanel(idx)}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                className="vw-glass-icon-btn"
                onClick={stepNext}
                aria-label={t.panels.nextAria}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="vw-panel-inspector" role="tabpanel" aria-label={activePanel.title}>
            <div className="vw-panel-inspector-content">
              <div className="vw-panel-meta-row">
                <span className="vw-panel-icon-badge" aria-hidden="true">
                  <ActiveIcon size={14} />
                </span>
                <span className="vw-panel-tag">{activePanel.tag}</span>
              </div>

              <h3 className="vw-panel-title">{activePanel.title}</h3>
              <p className="vw-ql-hook">{activePanel.hook}</p>
              <p className="vw-panel-summary">{activePanel.summary}</p>

              <ul className="vw-panel-highlights" aria-label={activePanel.title}>
                {activePanel.highlights.map(highlight => (
                  <li key={highlight} className="vw-panel-highlight-row">
                    <span className="vw-panel-check" aria-hidden="true">
                      <Check size={12} strokeWidth={2.5} />
                    </span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="vw-ql-neighbors vw-panel-neighbors">
              <button
                type="button"
                className="vw-ql-nav-card"
                onClick={stepPrev}
              >
                <ChevronLeft size={15} aria-hidden="true" />
                <span>
                  <small>{prevPanel.num}</small>
                  <strong>{prevPanel.shortTitle}</strong>
                </span>
              </button>
              <button
                type="button"
                className="vw-ql-nav-card is-next"
                onClick={stepNext}
              >
                <span>
                  <small>{nextPanel.num}</small>
                  <strong>{nextPanel.shortTitle}</strong>
                </span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      </SpotlightSurface>

      <dialog
        ref={quickLookRef}
        className="action-dialog vw-quicklook-dialog"
        aria-labelledby="quicklook-title"
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="vw-ql-shell">
          <div className="vw-ql-theater">
            <div className="vw-ql-frame" {...qlSwipe.handlers}>
              <div ref={qlSwipe.dragElRef} className="vw-panel-swipe-track">
                <m.img
                  key={`ql-${activePanel.id}`}
                  className="vw-ql-img"
                  data-fit={activePanel.id === 'split-cam-ppt' ? 'cover' : 'contain'}
                  src={activeAsset.src}
                  width={activeAsset.width}
                  height={activeAsset.height}
                  alt={activePanel.alt}
                  draggable={false}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0.35, transform: `translate3d(${enterOffset}px, 0, 0)` }
                  }
                  animate={{ opacity: 1, transform: 'translate3d(0px, 0, 0)' }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.2,
                    ease: easeOutCubic,
                  }}
                />
              </div>
            </div>

            <div className="vw-ql-hud" role="group" aria-label={t.panels.jumpLabel}>
              <button
                type="button"
                className="vw-glass-icon-btn"
                onClick={stepPrev}
                aria-label={t.panels.prevAria}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>

              <div className="vw-ql-pill-strip">
                {panels.map((item, idx) => {
                  const selected = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`vw-ql-chip${selected ? ' is-active' : ''}`}
                      aria-pressed={selected}
                      aria-label={`${item.num} ${item.shortTitle}`}
                      onClick={() => selectPanel(idx)}
                    >
                      {selected && (
                        <m.span
                          layoutId="vw-ql-hud-thumb"
                          className="vw-segment-thumb"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 460, damping: 36 }
                          }
                          aria-hidden="true"
                        />
                      )}
                      <span className="vw-ql-chip-text">
                        <span>{item.num}</span>
                        {selected && <small>{item.shortTitle}</small>}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="vw-glass-icon-btn"
                onClick={stepNext}
                aria-label={t.panels.nextAria}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="vw-ql-inspector">
            <div className="vw-ql-inspector-top">
              <div className="vw-panel-meta-row">
                <span className="vw-panel-icon-badge" aria-hidden="true">
                  <ActiveIcon size={14} />
                </span>
                <span className="vw-panel-counter">
                  {activePanel.num} / {String(panels.length).padStart(2, '0')}
                </span>
              </div>

              <form method="dialog">
                <button
                  type="submit"
                  className="vw-glass-icon-btn"
                  aria-label={t.panels.closeQuickLookAria}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </form>
            </div>

            <div className="vw-ql-inspector-body">
              <span className="vw-panel-tag">{activePanel.tag}</span>
              <h2 id="quicklook-title" className="vw-ql-title">{activePanel.title}</h2>

              <p className="vw-ql-hook">{activePanel.hook}</p>
              <p className="vw-ql-summary">{activePanel.summary}</p>

              <div className="vw-ql-highlights-wrap">
                <span className="vw-ql-group-label">{t.panels.whatsInsideLabel}</span>
                <ul className="vw-panel-highlights">
                  {activePanel.highlights.map(highlight => (
                    <li key={highlight} className="vw-panel-highlight-row">
                      <span className="vw-panel-check" aria-hidden="true">
                        <Check size={12} strokeWidth={2.5} />
                      </span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="vw-ql-neighbors">
              <button
                type="button"
                className="vw-ql-nav-card"
                onClick={stepPrev}
              >
                <ChevronLeft size={15} aria-hidden="true" />
                <span>
                  <small>{prevPanel.num}</small>
                  <strong>{prevPanel.shortTitle}</strong>
                </span>
              </button>
              <button
                type="button"
                className="vw-ql-nav-card is-next"
                onClick={stepNext}
              >
                <span>
                  <small>{nextPanel.num}</small>
                  <strong>{nextPanel.shortTitle}</strong>
                </span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      </dialog>
    </section>
  );
});

const WalkthroughBand = memo(function WalkthroughBand({ t, youtubeId }) {
  const chapters = t.showcase.chapters;
  const [videoStarted, setVideoStarted] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState(chapters[0].id);
  const activeChapter = chapters.find(c => c.id === activeChapterId) ?? chapters[0];

  return (
    <section className="vw-container vw-showcase-band" aria-labelledby="video-heading">
      <m.div className="vw-grid vw-showcase-top" {...revealProps}>
        <div className="vw-showcase-intro is-band-wide">
          <span className="vw-kicker">{t.showcase.kicker}</span>
          <h2 id="video-heading" className="vw-heading">
            {t.showcase.titleStart} <em>{t.showcase.titleEm}</em>
          </h2>
          <p className="vw-lead">{t.showcase.lead}</p>
        </div>
      </m.div>

      <m.div className="vw-split-window" {...stageDeckRevealProps}>
        <aside className="vw-sidebar" aria-label={t.showcase.indexHeading}>
          <div className="vw-sidebar-section">
            <span className="vw-sidebar-group">{t.showcase.indexHeading}</span>
            <div className="vw-chapter-list" role="tablist" aria-label={t.showcase.indexHeading}>
              {chapters.map(ch => {
                const selected = ch.id === activeChapterId;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`vw-chapter-row${selected ? ' is-selected' : ''}`}
                    onClick={() => setActiveChapterId(ch.id)}
                  >
                    <span className="vw-chapter-num">{ch.num}</span>
                    <span className="vw-chapter-copy">
                      <strong>{ch.title}</strong>
                      <small>{ch.tag}</small>
                    </span>
                    <ChevronRight size={14} className="vw-row-chevron" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <div className="vw-detail-pane">
          <div className="vw-detail-toolbar">
            <div className="vw-toolbar-meta">
              <strong>{activeChapter.title}</strong>
              <span>{activeChapter.num} · {activeChapter.tag}</span>
            </div>
            {youtubeId && (
              <span className="vw-stage-status">
                <i aria-hidden="true" /> {t.showcase.statusReady}
              </span>
            )}
          </div>

          <TiltedStage3D className="vw-video-stage-3d" disabled={youtubeId && videoStarted}>
            <div className="vw-video-canvas">
              {youtubeId && videoStarted ? (
                <iframe
                  className="vw-youtube-embed"
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
                  title="VanoWorship Video Showcase"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <>
                  <div className="vw-stage-atmosphere" aria-hidden="true" />
                  <div className="vw-video-glare" aria-hidden="true" />

                  {youtubeId ? (
                    <button
                      type="button"
                      className="vw-video-trigger"
                      onClick={() => setVideoStarted(true)}
                      aria-label={t.showcase.playAria}
                    >
                      <span className="vw-play-circle is-live" aria-hidden="true">
                        <Play size={26} fill="currentColor" />
                      </span>
                      <span className="vw-stage-title">{activeChapter.title}</span>
                      <span className="vw-stage-sub">{activeChapter.summary}</span>
                    </button>
                  ) : (
                    <div className="vw-video-placeholder">
                      <span className="vw-play-circle" aria-hidden="true">
                        <Play size={24} fill="currentColor" />
                      </span>
                      <span className="vw-stage-soon">{t.showcase.statusSoon}</span>
                      <h3>{activeChapter.title}</h3>
                      <p>{activeChapter.summary}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </TiltedStage3D>
        </div>
      </m.div>
    </section>
  );
});

const FeatureStudioBand = memo(function FeatureStudioBand({ t }) {
  const features = t.purpose.features;
  const [activeFeatureId, setActiveFeatureId] = useState(features[0].id);
  const [activePresetIdx, setActivePresetIdx] = useState(0);
  const [replayTick, setReplayTick] = useState(0);
  const [swappedLive, setSwappedLive] = useState(false);
  const [bibleVersion, setBibleVersion] = useState('KJV');

  const activeFeature = features.find(f => f.id === activeFeatureId) ?? features[0];
  const ActiveIcon = featureIcons[activeFeature.id] || Sparkles;

  return (
    <section className="vw-container vw-purpose-band" aria-labelledby="features-heading">
      <m.div className="vw-grid vw-purpose-head" {...revealProps}>
        <div className="vw-purpose-title">
          <span className="vw-kicker">{t.purpose.kicker}</span>
          <h2 id="features-heading" className="vw-heading">
            {t.purpose.titleStart} <em>{t.purpose.titleEm}</em> {t.purpose.titleEnd}
          </h2>
        </div>

        <div className="vw-purpose-summary">
          <p className="vw-lead">{t.purpose.lead}</p>
          <div className="vw-highlight-strip">
            {t.purpose.highlights.map(({ k, v }) => (
              <div key={k} className="vw-highlight-cell">
                <span>{k}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
        </div>
      </m.div>

      <SpotlightSurface as="div" className="vw-feature-studio" delay={0.1}>
        <aside className="vw-studio-sidebar" aria-label={t.purpose.kicker}>
          <div className="vw-studio-list" role="tablist" aria-label={t.purpose.kicker}>
            {features.map(item => {
              const Icon = featureIcons[item.id] || Sparkles;
              const selected = item.id === activeFeature.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`vw-studio-tab${selected ? ' is-selected' : ''}`}
                  onClick={() => setActiveFeatureId(item.id)}
                >
                  <span className="vw-studio-tab-icon" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <span className="vw-studio-tab-copy">
                    <strong>{item.title}</strong>
                    <small>{item.tag}</small>
                  </span>
                  <ChevronRight size={14} className="vw-row-chevron" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </aside>

        <div
          className={`vw-studio-stage${activeFeature.id === 'anim' ? ' is-expanded' : ''}`}
          role="tabpanel"
          aria-label={activeFeature.title}
        >
          <div className="vw-detail-toolbar">
            <div className="vw-toolbar-meta">
              <span className="vw-studio-toolbar-icon" aria-hidden="true">
                <ActiveIcon size={15} />
              </span>
              <strong>{activeFeature.title}</strong>
            </div>
          </div>

          <div className="vw-studio-canvas">
            {activeFeature.id === 'anim' && (() => {
              const animPreset = ANIM_PRESETS[activePresetIdx] || ANIM_PRESETS[0];
              const charTotal = ANIM_CHARS.length;
              const motionStyle = {
                '--lyric-play': animPreset.keyframe,
                '--lyric-duration': `${animPreset.duration}s`,
                '--lyric-curve': animPreset.ease,
                '--lyric-camera-duration': `${animPreset.duration * 10}s`,
                '--lyric-zoom-start': 1 - (DOLLY_ZOOM * 4) / 7,
                '--lyric-zoom-end': 1 + (DOLLY_ZOOM * 3) / 7,
                ...(animPreset.blurRadius
                  ? {
                      '--blur-radius': `${animPreset.blurRadius}px`,
                      '--blur-max': '8px',
                      '--lyric-focus-entry': 'vw-optical-focus-in',
                    }
                  : {}),
              };
              return (
                <div className="vw-demo-anim">
                  <div className="vw-demo-lyric-box">
                    <span
                      key={`${activeFeatureId}-${activePresetIdx}-${replayTick}`}
                      className={`vw-demo-lyric${animPreset.cameraScene ? ' is-camera-scene' : ''}${animPreset.accent ? ' has-sweep' : ''}`}
                      style={motionStyle}
                      aria-label={ANIM_LYRIC}
                    >
                      {ANIM_CHARS.map((ch, idx) => {
                        const offset = idx - (charTotal - 1) / 2;
                        const x = charTotal > 1 ? (2 * offset) / (charTotal - 1) : 0;
                        const unitStyle = {
                          '--lyric-stagger': `${(idx * DEFAULT_STAGGER_S).toFixed(2)}s`,
                          ...(animPreset.cameraScene
                            ? {
                                '--spread-x': `${(35 * x).toFixed(2)}px`,
                                '--spread-y': '0px',
                                '--tilt-x': '8deg',
                                '--tilt-y': `${((x < 0 ? -1 : 1) * (8 + 6 * Math.abs(x))).toFixed(2)}deg`,
                              }
                            : {}),
                        };
                        return (
                          <span
                            key={idx}
                            className={`vw-demo-char${animPreset.accent ? ' vw-demo-has-accent' : ''}`}
                            style={unitStyle}
                            aria-hidden="true"
                          >
                            <span className={`vw-demo-piece${animPreset.blurRadius ? ' is-optical-blur' : ''}`}>
                              {ch}
                            </span>
                            {animPreset.accent && (
                              <span className="vw-demo-accent is-light-sweep-shimmer">{ch}</span>
                            )}
                          </span>
                        );
                      })}
                    </span>
                  </div>
                  <div className="vw-segmented-pills is-preset-bar" role="group" aria-label={activeFeature.title}>
                    {activeFeature.presets.map((preset, idx) => {
                      const selected = activePresetIdx === idx;
                      return (
                        <button
                          key={preset}
                          type="button"
                          className={`vw-segment-btn${selected ? ' is-active' : ''}`}
                          aria-pressed={selected}
                          onClick={() => {
                            if (selected) {
                              setReplayTick(v => v + 1);
                            } else {
                              setActivePresetIdx(idx);
                            }
                          }}
                        >
                          {selected && (
                            <m.span
                              layoutId="vw-preset-thumb"
                              className="vw-segment-thumb"
                              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="vw-segment-label">{preset}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {activeFeature.id === 'dual' && (
              <div className="vw-demo-dual">
                <div className="vw-dual-cards">
                  <div className="vw-monitor-card">
                    <span className="vw-monitor-tag is-preview">{activeFeature.previewLabel}</span>
                    <strong>{swappedLive ? activeFeature.liveSample : activeFeature.previewSample}</strong>
                  </div>
                  <button
                    type="button"
                    className="vw-golive-pill"
                    onClick={() => setSwappedLive(v => !v)}
                  >
                    <span>{activeFeature.triggerLabel}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                  <div className="vw-monitor-card is-live">
                    <span className="vw-monitor-tag is-onair">{activeFeature.liveLabel}</span>
                    <strong>{swappedLive ? activeFeature.previewSample : activeFeature.liveSample}</strong>
                  </div>
                </div>
              </div>
            )}

            {activeFeature.id === 'cam' && (
              <div className="vw-demo-cam">
                <div className="vw-qr-card">
                  <QrCode size={42} strokeWidth={1.6} aria-hidden="true" />
                  <div className="vw-qr-meta">
                    <strong>http://192.168.1.12:3000</strong>
                    <span>{activeFeature.lanLabel}</span>
                  </div>
                </div>
                <div className="vw-lowerthird-preview">
                  <span>{activeFeature.lowerThirdLabel}</span>
                </div>
              </div>
            )}

            {activeFeature.id === 'ndi' && (
              <div className="vw-demo-ndi">
                <div className="vw-alpha-grid">
                  <div className="vw-ndi-banner">{activeFeature.sampleText}</div>
                </div>
                <div className="vw-ndi-badges">
                  <span>{activeFeature.badgeA}</span>
                  <span>{activeFeature.badgeB}</span>
                </div>
              </div>
            )}

            {activeFeature.id === 'bible' && (
              <div className="vw-demo-bible">
                <div className="vw-segmented-pills is-bible-toggle" role="group" aria-label={activeFeature.title}>
                  {['KJV', 'TB'].map(ver => {
                    const selected = bibleVersion === ver;
                    return (
                      <button
                        key={ver}
                        type="button"
                        className={`vw-segment-btn${selected ? ' is-active' : ''}`}
                        aria-pressed={selected}
                        onClick={() => setBibleVersion(ver)}
                      >
                        {selected && (
                          <m.span
                            layoutId="vw-bible-thumb"
                            className="vw-segment-thumb"
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="vw-segment-label">{ver}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="vw-verse-preview">
                  <small>{activeFeature.verses[bibleVersion].ref}</small>
                  <blockquote>{activeFeature.verses[bibleVersion].text}</blockquote>
                </div>
              </div>
            )}

            {activeFeature.id === 'offline' && (
              <div className="vw-demo-offline">
                {activeFeature.metrics.map(({ label, value }) => (
                  <div key={label} className="vw-offline-row">
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          {activeFeature.id !== 'anim' && (
            <div className="vw-studio-footer">
              <p>{activeFeature.summary}</p>
              <div className="vw-studio-spec">
                <span>{activeFeature.specLabel}</span>
                <strong>{activeFeature.specValue}</strong>
              </div>
            </div>
          )}
        </div>
      </SpotlightSurface>
    </section>
  );
});

const AboutAndCompareBand = memo(function AboutAndCompareBand({ t }) {
  const [colLabel, vwLabel, ...otherCols] = t.compare.columns;
  return (
    <>
      <section id="about-vanoworship" className="vw-container vw-about-band" aria-labelledby="about-heading">
        <m.div className="vw-grid vw-about-head" {...revealProps}>
          <div className="vw-about-intro">
            <span className="vw-kicker">{t.about.kicker}</span>
            <h2 id="about-heading" className="vw-heading">
              {t.about.titleStart} <em>{t.about.titleEm}</em>
            </h2>
            <p className="vw-lead">{t.about.lead}</p>
          </div>

          <SpotlightSurface as="figure" className="vw-about-visual" delay={0.1}>
            <img
              src="/og/vanoworship-preview.jpg"
              width="1024"
              height="553"
              alt={t.about.previewAlt}
              loading="lazy"
              decoding="async"
            />
            <figcaption>{t.about.previewCaption}</figcaption>
          </SpotlightSurface>
        </m.div>

        <div className="vw-about-grid">
          {t.about.cards.map(card => (
            <SpotlightSurface key={card.title} as="article" className="vw-about-card" delay={0.08}>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </SpotlightSurface>
          ))}
        </div>
      </section>

      <section id="compare" className="vw-container vw-compare-band" aria-labelledby="compare-heading">
        <m.div className="vw-grid vw-showcase-top" {...revealProps}>
          <div className="vw-showcase-intro is-band-wide">
            <span className="vw-kicker">{t.compare.kicker}</span>
            <h2 id="compare-heading" className="vw-heading">
              {t.compare.titleStart} <em>{t.compare.titleEm}</em>
            </h2>
            <p className="vw-lead">{t.compare.lead}</p>
          </div>
        </m.div>

        <SpotlightSurface as="div" className="vw-compare-surface" delay={0.08}>
          <div className="vw-compare-scroll">
            <table className="vw-compare-table">
              <thead>
                <tr>
                  <th scope="col">{colLabel}</th>
                  <th scope="col" className="is-vano">{vwLabel}</th>
                  {otherCols.map(name => (
                    <th key={name} scope="col">{name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.compare.rows.map(([feature, vano, ew, pp, fs]) => (
                  <tr key={feature}>
                    <th scope="row">{feature}</th>
                    <td className="is-vano">{vano}</td>
                    <td>{ew}</td>
                    <td>{pp}</td>
                    <td>{fs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SpotlightSurface>
      </section>

      <section id="faq" className="vw-container vw-faq-band" aria-labelledby="faq-heading">
        <m.div className="vw-grid vw-showcase-top" {...revealProps}>
          <div className="vw-showcase-intro is-band-wide">
            <span className="vw-kicker">{t.faq.kicker}</span>
            <h2 id="faq-heading" className="vw-heading">
              {t.faq.titleStart} <em>{t.faq.titleEm}</em>
            </h2>
          </div>
        </m.div>

        <div className="vw-faq-grid">
          {t.faq.items.map(item => (
            <SpotlightSurface key={item.q} as="article" className="vw-faq-card" delay={0.06}>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </SpotlightSurface>
          ))}
        </div>
      </section>
    </>
  );
});

const ClosingCtaBand = memo(function ClosingCtaBand({ t, isIdRoute, downloadUrl, onDownloadFallback, onOpenSupport }) {
  const portfolioHref = isIdRoute ? '../../' : '../';
  const altLangHref = isIdRoute ? '../' : './id/';
  return (
    <section className="vw-container vw-cta-band" aria-labelledby="cta-heading">
      <SpotlightSurface as="div" className="vw-cta-panel" delay={0.08}>
        <div className="vw-cta-copy">
          <span className="vw-kicker">{t.cta.kicker}</span>
          <h2 id="cta-heading" className="vw-heading">
            {t.cta.titleStart} <em>{t.cta.titleEm}</em>{t.cta.titleEnd}
          </h2>
          <p className="vw-lead">{t.cta.lead}</p>
        </div>

        <div className="vw-cta-actions">
          {downloadUrl ? (
            <a className="button button-primary" href={downloadUrl} download>
              <span className="action-icon"><Download aria-hidden="true" /></span>
              <span>{t.hero.downloadLabel} <small>{t.hero.downloadSub}</small></span>
            </a>
          ) : (
            <button className="button button-primary" type="button" onClick={onDownloadFallback}>
              <span className="action-icon"><Download aria-hidden="true" /></span>
              <span>{t.hero.downloadLabel} <small>{t.hero.downloadSub}</small></span>
            </button>
          )}
          <button className="button button-support" type="button" onClick={onOpenSupport}>
            <span className="action-icon"><Heart aria-hidden="true" /></span>
            <span className="support-label">{t.hero.supportLabel}</span>
          </button>
        </div>
      </SpotlightSurface>

      <footer className="vw-footer">
        <span>{t.cta.footerLeft}</span>
        <div className="vw-footer-links">
          <a className="vw-portfolio-link" href={altLangHref}>
            {t.cta.altLangLabel}
          </a>
          <a className="vw-portfolio-link" href={portfolioHref}>
            {t.cta.footerLink} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </footer>
    </section>
  );
});

export const Showcase = memo(function Showcase({ lang = 'en', isIdRoute = false, isCompact = false, downloadUrl, onDownloadFallback, onOpenSupport, onReady }) {
  const t = copy[lang] || copy.en;
  const youtubeId = extractYouTubeId(YOUTUBE_VIDEO_URL);

  return (
    <div className="vw-showcase">
      <TopographyBackdrop dpr={isCompact ? 0.9 : 1.25} onReady={onReady} />
      <PanelTourBand t={t} />
      <WalkthroughBand t={t} youtubeId={youtubeId} />
      <FeatureStudioBand t={t} />
      <AboutAndCompareBand t={t} />
      <ClosingCtaBand
        t={t}
        isIdRoute={isIdRoute}
        downloadUrl={downloadUrl}
        onDownloadFallback={onDownloadFallback}
        onOpenSupport={onOpenSupport}
      />
    </div>
  );
});
