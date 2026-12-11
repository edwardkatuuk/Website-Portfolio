import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  m,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Download,
  Heart,
  Maximize2,
  Monitor,
  QrCode,
  Radio,
  Sparkles,
  X,
} from 'lucide-react';
import logoNew from '../Assets/logo-vanoworship-new.webp';
import parallaxRidge from '../Assets/RIDGE BARU TAJAM.webp';
import sanctuaryBg from '../Assets/sanctuary-bg.webp';
import sanctuaryMobileBg from '../Assets/sanctuary-bg-mobile.webp';
import featAlphaNdi from '../Assets/features/feat-01-alpha-ndi.webp';
import featTextAnimations from '../Assets/features/feat-02-text-animations.webp';
import featVjStudio from '../Assets/features/feat-03-vj-studio.webp';
import featOfflineBible from '../Assets/features/feat-04-offline-bible.webp';
import featStagePresets from '../Assets/features/feat-05-stage-presets.webp';
import featQrPhoneCam from '../Assets/features/feat-06-qr-phone-cam.webp';
import featSplitCam from '../Assets/features/feat-07-split-cam.webp';
import featDualDisplay from '../Assets/features/feat-08-dual-display.webp';
import featProfilePacks from '../Assets/features/feat-09-profile-packs.webp';

const FEATURE_MEDIA = {
  'alpha-ndi': { src: featAlphaNdi, width: 1434, height: 806, span: 'is-span-7' },
  'lyric-animations': { src: featTextAnimations, width: 1400, height: 1145, span: 'is-span-5' },
  'vj-studio': { src: featVjStudio, width: 1426, height: 1070, span: 'is-span-4' },
  'offline-bible': { src: featOfflineBible, width: 1426, height: 1070, span: 'is-span-4' },
  'qr-phone-cam': { src: featQrPhoneCam, width: 1276, height: 957, span: 'is-span-4' },
  'stage-presets': { src: featStagePresets, width: 1434, height: 806, span: 'is-span-6' },
  'split-cam': { src: featSplitCam, width: 1600, height: 900, span: 'is-span-6' },
  'dual-display': { src: featDualDisplay, width: 1434, height: 806, span: 'is-span-6' },
  'profile-packs': { src: featProfilePacks, width: 1434, height: 806, span: 'is-span-6' },
};

const EASE_OUT = [0.23, 1, 0.32, 1];
const EASE_IN_OUT = [0.77, 0, 0.175, 1];
const touchScroll = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
const nativeTouchReveal = touchScroll &&
  window.CSS?.supports('animation-timeline: view()') &&
  window.CSS?.supports('animation-range: entry');
const touchRevealViewport = { once: false, amount: 0.01, margin: '180px 0px' };
const revealViewport = touchScroll ? touchRevealViewport : { once: false, amount: 0.08 };

const specIcons = {
  anim: Sparkles,
  bible: BookOpen,
  stage: Monitor,
  cam: QrCode,
  ndi: Radio,
};

function ScrubTextRun({ text, progress, charOffset, totalChars, startSpan = 0, endSpan = 0.78, minOpacity = 0.2, maxOpacity = 1 }) {
  const runRef = useRef(null);
  const span = Math.max(0.01, endSpan - startSpan);
  const charWindow = Math.min(0.18, span * 0.24);

  useLayoutEffect(() => {
    const letters = Array.from(runRef.current.querySelectorAll('.vw-scrub-char'), element => {
      const index = charOffset + Number(element.dataset.charIndex);
      const ratio = totalChars > 1 ? index / (totalChars - 1) : 0;
      const start = startSpan + ratio * Math.max(0.01, span - charWindow);
      const end = Math.min(1, start + charWindow);
      return { element, start, range: end - start, opacity: undefined };
    });

    // Keep the same stagger and spring with one subscription per text run.
    const paint = value => {
      for (const letter of letters) {
        const position = Math.min(1, Math.max(0, (value - letter.start) / letter.range));
        const opacity = minOpacity + (maxOpacity - minOpacity) * position;
        if (opacity === letter.opacity) continue;
        letter.opacity = opacity;
        letter.element.style.opacity = opacity;
      }
    };
    paint(progress.get());
    return progress.on('change', paint);
  }, [text, progress, charOffset, totalChars, startSpan, span, charWindow, minOpacity, maxOpacity]);

  const words = text.split(' ');
  let index = 0;
  return (
    <span ref={runRef} style={{ display: 'contents' }}>
      {words.map((word, wordIndex) => {
        const wordElement = (
          <span key={wordIndex} className="vw-scrub-word">
            {Array.from(word, (char, charIndex) => (
              <span key={charIndex} className="vw-scrub-char" data-char-index={index++}>{char}</span>
            ))}
          </span>
        );
        if (wordIndex === words.length - 1) return wordElement;
        index++; // Include the space in the original stagger.
        return <span key={wordIndex}>{wordElement}{' '}</span>;
      })}
    </span>
  );
}

function ScrubSpecItem({ icon: Icon, label, progress, charOffset, totalChars }) {
  const itemStart = 0.62 + (charOffset / Math.max(1, totalChars)) * 0.14;
  const iconOpacity = useTransform(progress, [itemStart, Math.min(1, itemStart + 0.1)], [0.22, 1]);
  return (
    <li className="vw-spec-item">
      <m.span className="vw-spec-icon" style={{ opacity: iconOpacity }} aria-hidden="true">
        <Icon size={12} strokeWidth={1.9} />
      </m.span>
      <span aria-hidden="true">
        <ScrubTextRun
          text={label}
          progress={progress}
          charOffset={charOffset}
          totalChars={totalChars}
          startSpan={0.62}
          endSpan={0.95}
          minOpacity={0.22}
          maxOpacity={1}
        />
      </span>
      <span className="vw-sr-only">{label}</span>
    </li>
  );
}

/**
 * Bidirectional scroll-triggered In/Out reveal block using GPU transform + opacity + subtle optical focus.
 */
function InOutReveal({
  as = 'div',
  children,
  className = '',
  delay = 0,
  distance = 24,
  scale = 0.975,
}) {
  const reduceMotion = useReducedMotion();
  const MotionEl = m[as] || m.div;

  if (nativeTouchReveal && !reduceMotion) {
    const Element = as;
    return (
      <Element
        className={`vw-touch-scroll-reveal ${className}`.trim()}
        style={{ '--reveal-distance': `${distance}px`, '--reveal-scale': scale }}
      >
        {children}
      </Element>
    );
  }

  if (reduceMotion) {
    return (
      <MotionEl
        className={className}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={touchScroll ? touchRevealViewport : { once: false, amount: 'some' }}
        transition={{ duration: 0.25, delay: Math.min(delay, 0.12) }}
      >
        {children}
      </MotionEl>
    );
  }

  return (
    <MotionEl
      className={className}
      initial={{
        opacity: 0,
        transform: `translate3d(0, ${distance}px, 0) scale(${scale})`,
        filter: 'blur(4px)',
      }}
      whileInView={{
        opacity: 1,
        transform: 'translate3d(0, 0px, 0) scale(1)',
        filter: 'blur(0px)',
      }}
      viewport={revealViewport}
      transition={{
        duration: 0.72,
        delay,
        ease: EASE_OUT,
      }}
    >
      {children}
    </MotionEl>
  );
}

/**
 * Interactive pointer-reactive spotlight surface for feature placeholders.
 */
function BloomCard({ children, className = '', delay = 0 }) {
  const cardRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const handlePointerMove = useCallback(e => {
    if (e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--mx', `${x.toFixed(1)}%`);
    el.style.setProperty('--my', `${y.toFixed(1)}%`);
  }, []);

  const cardClass = `vw-bloom-card ${className}`.trim();
  if (nativeTouchReveal && !reduceMotion) {
    return (
      <article ref={cardRef} className={`vw-touch-scroll-reveal ${cardClass}`} onPointerMove={handlePointerMove}>
        {children}
      </article>
    );
  }

  return (
    <m.article
      ref={cardRef}
      className={cardClass}
      onPointerMove={handlePointerMove}
      initial={
        reduceMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              transform: 'translate3d(0, 22px, 0) scale(0.97)',
            }
      }
      whileInView={
        reduceMotion
          ? { opacity: 1 }
          : {
              opacity: 1,
              transform: 'translate3d(0, 0px, 0) scale(1)',
            }
      }
      viewport={revealViewport}
      transition={{
        duration: reduceMotion ? 0.22 : 0.62,
        delay: reduceMotion ? 0 : Math.min(delay, 0.32),
        ease: EASE_OUT,
      }}
    >
      {children}
    </m.article>
  );
}

/**
 * Editorial Bento feature card: framed VanoWorship screenshot above + concise copy anchored below.
 */
function FeatureRoleCard({
  slot,
  index,
  onHoverStart,
  onHoverEnd,
  onHoverMove,
  onTouchHoldStart,
  onTouchHoldCancel,
  onPinnedOpen,
}) {
  const media = FEATURE_MEDIA[slot.id];
  const screenshot = media?.src;
  const holdTimerRef = useRef(null);
  const pointerOriginRef = useRef(null);
  const holdFiredRef = useRef(false);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearHoldTimer(), [clearHoldTimer]);

  const handlePointerEnter = useCallback(
    e => {
      if (media && e.pointerType === 'mouse') {
        onHoverStart(slot, media);
      }
    },
    [media, slot, onHoverStart]
  );

  const handlePointerLeave = useCallback(
    e => {
      if (e.pointerType === 'mouse') {
        onHoverEnd(slot.id);
      }
      clearHoldTimer();
    },
    [slot.id, onHoverEnd, clearHoldTimer]
  );

  const handlePointerDown = useCallback(
    e => {
      if (!media || e.pointerType === 'mouse') return;
      clearHoldTimer();
      holdFiredRef.current = false;
      pointerOriginRef.current = { x: e.clientX, y: e.clientY };
      holdTimerRef.current = window.setTimeout(() => {
        holdFiredRef.current = true;
        onTouchHoldStart(slot, media);
      }, 210);
    },
    [media, slot, onTouchHoldStart, clearHoldTimer]
  );

  const handlePointerMove = useCallback(
    e => {
      if (e.pointerType === 'mouse') {
        if (media) onHoverMove(slot, media);
        return;
      }
      if (!pointerOriginRef.current) return;
      const dx = e.clientX - pointerOriginRef.current.x;
      const dy = e.clientY - pointerOriginRef.current.y;
      if (dx * dx + dy * dy > 100) {
        clearHoldTimer();
        pointerOriginRef.current = null;
        if (holdFiredRef.current) {
          holdFiredRef.current = false;
          onTouchHoldCancel();
        }
      }
    },
    [clearHoldTimer, media, onHoverMove, onTouchHoldCancel, slot]
  );

  const handlePointerUpOrCancel = useCallback(
    e => {
      if (e.pointerType === 'mouse') return;
      const wasHeld = holdFiredRef.current;
      clearHoldTimer();
      holdFiredRef.current = false;
      if (wasHeld) {
        onTouchHoldCancel();
      } else if (e.type === 'pointerup' && pointerOriginRef.current && media) {
        const dx = e.clientX - pointerOriginRef.current.x;
        const dy = e.clientY - pointerOriginRef.current.y;
        if (dx * dx + dy * dy <= 100) {
          onPinnedOpen(slot, media);
        }
      }
      pointerOriginRef.current = null;
    },
    [clearHoldTimer, onTouchHoldCancel, onPinnedOpen, slot, media]
  );

  const handleKeyDown = useCallback(
    e => {
      if (!media) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onPinnedOpen(slot, media);
      }
    },
    [media, slot, onPinnedOpen]
  );

  return (
    <BloomCard
      className={`vw-feature-card ${media?.span || ''}`.trim()}
      delay={index * 0.045}
    >
      <div className="vw-feature-slot-rim" aria-hidden="true" />
      <div className="vw-feature-media-wrap">
        <div
          className={`vw-feature-media${screenshot ? ' is-zoomable' : ''}`}
          role={screenshot ? 'button' : undefined}
          tabIndex={screenshot ? 0 : undefined}
          aria-label={screenshot ? slot.title : undefined}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          onKeyDown={handleKeyDown}
          onContextMenu={e => {
            if (screenshot) e.preventDefault();
          }}
        >
          {screenshot ? (
            <>
              <img
                className="vw-feature-img"
                src={screenshot}
                alt={slot.label || slot.title}
                width={media.width}
                height={media.height}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
              <span className="vw-feature-zoom-badge" aria-hidden="true">
                <Maximize2 size={12} strokeWidth={2} />
              </span>
            </>
          ) : (
            <span className="vw-placeholder-tag">{slot.label}</span>
          )}
        </div>
      </div>
      <div className="vw-feature-copy">
        <h3 className="vw-feature-title">{slot.title}</h3>
        <p className="vw-feature-desc">{slot.desc}</p>
      </div>
    </BloomCard>
  );
}

/**
 * Viewport-centered feature preview lightbox rendered via portal so scroll/parallax transforms
 * on ancestor sections never constrain fixed positioning or backdrop blur.
 */
function FeatureLightbox({ active, reduceMotion, onDismiss }) {
  if (typeof document === 'undefined') return null;
  const isInteractive = active?.mode === 'pinned';
  const media = active?.media;
  const aspectStyle = media
    ? {
        aspectRatio: `${media.width} / ${media.height}`,
        width: `min(94vw, 66rem, calc(78vh * ${media.width} / ${media.height}))`,
      }
    : undefined;

  return createPortal(
    <AnimatePresence>
      {active && (
        <div
          className={`vw-lightbox-root${isInteractive ? ' is-interactive' : ' is-peek'}`}
          role="dialog"
          aria-modal={isInteractive ? 'true' : undefined}
          aria-label={active.slot.title}
        >
          <m.div
            key="vw-lightbox-backdrop"
            className="vw-lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            onClick={isInteractive ? onDismiss : undefined}
          />
          <div
            className="vw-lightbox-stage"
            onClick={isInteractive ? onDismiss : undefined}
          >
            <m.figure
              key={`vw-lightbox-${active.slot.id}`}
              className="vw-lightbox-figure"
              style={aspectStyle ? { width: aspectStyle.width } : undefined}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.94)' }
              }
              animate={
                reduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
              }
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translate3d(0, 8px, 0) scale(0.95)' }
              }
              transition={{ duration: 0.24, ease: EASE_OUT }}
              onClick={isInteractive ? e => e.stopPropagation() : undefined}
            >
              <div
                className="vw-lightbox-media"
                style={aspectStyle ? { aspectRatio: aspectStyle.aspectRatio } : undefined}
              >
                <img
                  className="vw-lightbox-img"
                  src={media?.src}
                  alt={active.slot.label || active.slot.title}
                  width={media?.width || 1280}
                  height={media?.height || 720}
                  draggable={false}
                />
                {isInteractive && (
                  <button
                    type="button"
                    className="vw-lightbox-close"
                    aria-label="Close preview"
                    onClick={onDismiss}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
              <figcaption className="vw-lightbox-caption">
                <strong>{active.slot.title}</strong>
              </figcaption>
            </m.figure>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export const ValleyAndShowcase = memo(function ValleyAndShowcase({
  t,
  lang,
  isIdRoute,
  isCompact = false,
  downloadUrl,
  onDownloadFallback,
  onOpenSupport,
}) {
  const valleyRef = useRef(null);
  const statementRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [openFaqId, setOpenFaqId] = useState(null);
  const [activePreview, setActivePreview] = useState(null);
  const hoverIntentRef = useRef(null);
  const hoverPausedRef = useRef(false);

  const clearHoverIntent = useCallback(() => {
    if (hoverIntentRef.current) {
      window.clearTimeout(hoverIntentRef.current);
      hoverIntentRef.current = null;
    }
  }, []);

  const handleFeatureHoverStart = useCallback(
    (slot, media) => {
      if (hoverPausedRef.current) return;
      clearHoverIntent();
      hoverIntentRef.current = window.setTimeout(() => {
        setActivePreview(curr => {
          if (curr?.mode === 'pinned') return curr;
          return { slot, media, mode: 'hover' };
        });
      }, 95);
    },
    [clearHoverIntent]
  );

  const handleFeatureHoverMove = useCallback((slot, media) => {
    if (!hoverPausedRef.current) return;
    hoverPausedRef.current = false;
    handleFeatureHoverStart(slot, media);
  }, [handleFeatureHoverStart]);

  const handleFeatureHoverEnd = useCallback(
    slotId => {
      clearHoverIntent();
      setActivePreview(curr => {
        if (!curr || curr.mode !== 'hover' || curr.slot.id !== slotId) return curr;
        return null;
      });
    },
    [clearHoverIntent]
  );

  const handleTouchHoldStart = useCallback(
    (slot, media) => {
      clearHoverIntent();
      setActivePreview({ slot, media, mode: 'touch-hold' });
    },
    [clearHoverIntent]
  );

  const handleTouchHoldCancel = useCallback(() => {
    setActivePreview(curr => (curr?.mode === 'touch-hold' ? null : curr));
  }, []);

  const handlePinnedOpen = useCallback(
    (slot, media) => {
      clearHoverIntent();
      setActivePreview({ slot, media, mode: 'pinned' });
    },
    [clearHoverIntent]
  );

  const handleDismissPreview = useCallback(() => {
    clearHoverIntent();
    setActivePreview(null);
  }, [clearHoverIntent]);

  useEffect(() => {
    if (!activePreview) return undefined;
    const onKeyDown = e => {
      if (e.key === 'Escape') handleDismissPreview();
    };
    const onTouchRelease = () => {
      setActivePreview(curr => (curr?.mode === 'touch-hold' ? null : curr));
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerup', onTouchRelease, { passive: true });
    window.addEventListener('pointercancel', onTouchRelease, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerup', onTouchRelease);
      window.removeEventListener('pointercancel', onTouchRelease);
    };
  }, [activePreview, handleDismissPreview]);

  useEffect(() => {
    const onWheel = () => {
      // Scrolling a new card under a stationary pointer should not reopen the preview.
      if (hoverPausedRef.current) return;
      hoverPausedRef.current = true;
      clearHoverIntent();
      setActivePreview(curr => (curr?.mode === 'hover' ? null : curr));
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      clearHoverIntent();
    };
  }, [clearHoverIntent]);

  // Continuous Dolly In + gentle vertical parallax across Ridge exit -> Features -> FAQ -> Footer
  const { scrollYProgress: sanctuaryRaw } = useScroll({
    target: valleyRef,
    offset: ['start -0.35', 'end end'],
  });
  const smoothSanctuary = useSpring(sanctuaryRaw, {
    stiffness: 90,
    damping: 26,
    mass: 0.6,
  });
  const sanctuaryY = useTransform(smoothSanctuary, [0, 1], [-24, 24]);
  const sanctuaryScale = useTransform(smoothSanctuary, [0, 1], [1.0, isCompact ? 1.42 : 1.34]);
  const sanctuaryTransform = useMotionTemplate`translate3d(0, ${sanctuaryY}px, 0) scale(${sanctuaryScale})`;

  // Continuous multi-stage parallax lift on Ridge Cap + synced Statement overlay (keeps rising through Foto Fitur)
  const { scrollYProgress: curtainScroll } = useScroll({
    target: valleyRef,
    offset: ['start 0.45', 'start -2.4'],
  });

  const smoothCurtain = useSpring(curtainScroll, {
    stiffness: 110,
    damping: 26,
    mass: 0.55,
  });

  const ridgeExtraY = useTransform(
    smoothCurtain,
    [0, 0.12, 0.42, 1],
    isCompact ? [24, -10, -245, -420] : [28, -10, -295, -560]
  );
  const ridgeScale = useTransform(smoothCurtain, [0, 0.42, 1], [1.01, 1.05, 1.07]);
  const ridgeTransform = useMotionTemplate`translate3d(0, ${ridgeExtraY}px, 0) scale(${ridgeScale})`;

  const stmtParallaxY = useTransform(
    smoothCurtain,
    [0, 0.12, 0.42, 1],
    isCompact ? [24, -10, -210, -370] : [28, -10, -255, -500]
  );
  const stmtTransform = useMotionTemplate`translate3d(0, ${stmtParallaxY}px, 0)`;

  // Per-character scroll reveal calibrated for stmtParallaxY upward lift so center visually hits 100% bright white
  const { scrollYProgress: scrubRaw } = useScroll({
    target: statementRef,
    offset: ['start 1.05', 'center 0.80'],
  });

  const smoothScrub = useSpring(scrubRaw, {
    stiffness: 260,
    damping: 32,
    mass: 0.25,
  });

  const accentGlowOpacity = useTransform(smoothScrub, [0.58, 0.92], [0, 1]);

  const statementTotalChars = useMemo(
    () => t.statement.body.length + 1 + t.statement.accent.length,
    [t.statement.body, t.statement.accent]
  );

  const specMetrics = useMemo(() => {
    let offset = 0;
    const entries = t.statement.specs.map(spec => {
      const startOffset = offset;
      offset += spec.label.length + 2;
      return { ...spec, offset: startOffset };
    });
    return { entries, total: offset };
  }, [t.statement.specs]);

  const toggleFaq = useCallback(id => {
    setOpenFaqId(curr => (curr === id ? null : id));
  }, []);

  const portfolioHref = isIdRoute ? '../../' : '../';
  const altLangHref = isIdRoute ? '../' : './id/';

  return (
    <section ref={valleyRef} className="vw-valley-curtain" aria-label={t.features.ariaLabel}>
      <div className="vw-valley-shift">
        {/* Sharp Frosty Mountain Ridge Cap with Deep Scroll Overtake Parallax */}
        <m.div
          className="vw-ridge-cap"
          style={reduceMotion ? undefined : { transform: ridgeTransform }}
          aria-hidden="true"
        >
          <div className="vw-ridge-aura" />
          <img
            className="vw-ridge-img"
            src={parallaxRidge}
            width="3840"
            height="6416"
            alt=""
            decoding="async"
          />
        </m.div>

        {/* Continuous Valley Container Flowing Cleanly Over Ridge into Sanctuary Backdrop */}
        <div className="vw-valley-body">
          <div className="vw-valley-glow" aria-hidden="true" />

          {/* Statement + Spec Strip (z-5 cleanly in front of ridge; tighter bottom flow brings 6 cards up) */}
          <m.div
            className="vw-statement-band"
            style={reduceMotion ? undefined : { transform: stmtTransform }}
          >
            <div ref={statementRef} className="vw-statement-inner">
              <AnimatePresence mode="wait">
                <m.div
                  key={`stmt-${lang}`}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                  transition={{ duration: 0.32, ease: EASE_OUT }}
                >
                  <p className="vw-statement-copy">
                    <span className="vw-sr-only">
                      {`${t.statement.body} ${t.statement.accent}`}
                    </span>
                    <span aria-hidden="true">
                      {reduceMotion ? (
                        <>
                          {t.statement.body}{' '}
                          <em className="vw-serif-bloom">{t.statement.accent}</em>
                        </>
                      ) : (
                        <>
                          <ScrubTextRun
                            text={t.statement.body}
                            progress={smoothScrub}
                            charOffset={0}
                            totalChars={statementTotalChars}
                            startSpan={0}
                            endSpan={0.72}
                            minOpacity={0.2}
                            maxOpacity={1}
                          />{' '}
                          <em className="vw-serif-bloom vw-scrub-accent">
                            <m.span
                              className="vw-scrub-accent-glow"
                              style={{ opacity: accentGlowOpacity }}
                              aria-hidden="true"
                            />
                            <ScrubTextRun
                              text={t.statement.accent}
                              progress={smoothScrub}
                              charOffset={t.statement.body.length + 1}
                              totalChars={statementTotalChars}
                              startSpan={0}
                              endSpan={0.86}
                              minOpacity={0.2}
                              maxOpacity={1}
                            />
                          </em>
                        </>
                      )}
                    </span>
                  </p>

                  <ul className="vw-spec-strip" aria-label="Highlights">
                    {specMetrics.entries.map(({ id, label, offset }) => {
                      const Icon = specIcons[id] || Sparkles;
                      if (reduceMotion) {
                        return (
                          <li key={id} className="vw-spec-item">
                            <span className="vw-spec-icon" aria-hidden="true">
                              <Icon size={12} strokeWidth={1.9} />
                            </span>
                            <span>{label}</span>
                          </li>
                        );
                      }
                      return (
                        <ScrubSpecItem
                          key={id}
                          icon={Icon}
                          label={label}
                          progress={smoothScrub}
                          charOffset={offset}
                          totalChars={specMetrics.total}
                        />
                      );
                    })}
                  </ul>
                </m.div>
              </AnimatePresence>
            </div>
          </m.div>

          {/* Post-Ridge Sanctuary Stage (sanctuary backdrop sits at z-1 behind lower ridge z-2 for seamless cave emerge) */}
          <div className="vw-post-ridge-stage">
            <div className="vw-sanctuary-backdrop" aria-hidden="true">
              <div className="vw-sanctuary-sticky">
                <m.div
                  className="vw-sanctuary-motion"
                  style={reduceMotion ? undefined : { transform: sanctuaryTransform }}
                >
                  <picture>
                    <source media="(max-width: 760px), (max-aspect-ratio: 1/1)" srcSet={sanctuaryMobileBg} />
                    <img
                      className="vw-sanctuary-img"
                      src={sanctuaryBg}
                      width="2560"
                      height="1428"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                </m.div>
                <div className="vw-sanctuary-vignette" />
              </div>
              <div className="vw-sanctuary-top-fade" />
            </div>

            {/* Built for Sunday. Nothing locked. Header + 9-Card Bento Feature Showcase */}
            <section className="vw-features-band" aria-labelledby="features-heading">
              <InOutReveal as="header" className="vw-features-head" distance={20} scale={0.985}>
                <AnimatePresence mode="wait">
                  <m.div
                    key={`feat-head-${lang}`}
                    className="vw-features-head-inner"
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, filter: 'blur(0px)' }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                  >
                    <span className="vw-features-eyebrow">{t.features.eyebrow}</span>
                    <h2 id="features-heading" className="vw-features-title">
                      {t.features.titleStart}{' '}
                      <em className="vw-serif-bloom">{t.features.titleEm}</em>
                    </h2>
                    <p className="vw-features-lead">{t.features.lead}</p>
                  </m.div>
                </AnimatePresence>
              </InOutReveal>

              <AnimatePresence mode="wait">
                <m.div
                  key={`feat-${lang}`}
                  className="vw-features-grid"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                >
                  {t.features.slots.map((slot, idx) => (
                    <FeatureRoleCard
                      key={slot.id}
                      slot={slot}
                      index={idx}
                      onHoverStart={handleFeatureHoverStart}
                      onHoverEnd={handleFeatureHoverEnd}
                      onHoverMove={handleFeatureHoverMove}
                      onTouchHoldStart={handleTouchHoldStart}
                      onTouchHoldCancel={handleTouchHoldCancel}
                      onPinnedOpen={handlePinnedOpen}
                    />
                  ))}
                </m.div>
              </AnimatePresence>
            </section>

          {/* 2-Column Split Header + 2-Column Interactive FAQ Cards */}
          <section id="faq" className="vw-faq-band" aria-labelledby="faq-heading">
            <InOutReveal as="div" className="vw-faq-head" distance={22}>
              <AnimatePresence mode="wait">
                <m.div
                  key={`faq-head-${lang}`}
                  className="vw-faq-head-grid"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                >
                  <h2 id="faq-heading" className="vw-faq-title">
                    {t.faq.titleStart}{' '}
                    <em className="vw-serif-bloom">{t.faq.titleEm}</em>
                  </h2>
                  <p className="vw-faq-lead">{t.faq.lead}</p>
                </m.div>
              </AnimatePresence>
            </InOutReveal>

            <div className="vw-faq-grid">
              {[0, 1].map(col => (
                <div key={col} className="vw-faq-col">
                  {t.faq.items
                    .filter((_, idx) => idx % 2 === col)
                    .map((item, rowIdx) => {
                      const isOpen = openFaqId === item.id;
                      const panelId = `faq-panel-${item.id}`;
                      const triggerId = `faq-trigger-${item.id}`;
                      return (
                        <InOutReveal
                          key={item.id}
                          as="article"
                          className={`vw-faq-item${isOpen ? ' is-open' : ''}`}
                          delay={col * 0.06 + rowIdx * 0.04}
                          distance={18}
                          scale={0.985}
                        >
                          <button
                            id={triggerId}
                            type="button"
                            className="vw-faq-trigger"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => toggleFaq(item.id)}
                          >
                            <span className="vw-faq-question">{item.q}</span>
                            <span className="vw-faq-arrow" aria-hidden="true">
                              <ArrowRight size={17} strokeWidth={1.75} />
                            </span>
                          </button>

                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <m.div
                                id={panelId}
                                role="region"
                                aria-labelledby={triggerId}
                                className="vw-faq-panel"
                                initial={
                                  reduceMotion
                                    ? { opacity: 0 }
                                    : { height: 0, opacity: 0, filter: 'blur(4px)' }
                                }
                                animate={
                                  reduceMotion
                                    ? { opacity: 1 }
                                    : { height: 'auto', opacity: 1, filter: 'blur(0px)' }
                                }
                                exit={
                                  reduceMotion
                                    ? { opacity: 0 }
                                    : { height: 0, opacity: 0, filter: 'blur(4px)' }
                                }
                                transition={{
                                  height: { duration: 0.34, ease: EASE_IN_OUT },
                                  opacity: { duration: 0.26, ease: EASE_OUT },
                                  filter: { duration: 0.28, ease: EASE_OUT },
                                }}
                              >
                                <p className="vw-faq-answer">{item.a}</p>
                              </m.div>
                            )}
                          </AnimatePresence>
                        </InOutReveal>
                      );
                    })}
                </div>
              ))}
            </div>
          </section>

          {/* Compact Closing CTA + Monumental Cinematic Giant VanoWorship Footer */}
          <footer id="download" className="vw-download-footer" aria-labelledby="footer-cta-heading">
            <div className="vw-footer-bloom" aria-hidden="true" />

            <InOutReveal as="div" className="vw-footer-cta-box" distance={22} scale={0.985}>
              <AnimatePresence mode="wait">
                <m.div
                  key={`footer-${lang}`}
                  className="vw-footer-copy"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)' }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                >
                  <h2 id="footer-cta-heading" className="vw-footer-title">
                    {t.footer.titleStart}
                    <br />
                    <em className="vw-serif-bloom">{t.footer.titleEm}</em>
                  </h2>
                  <p className="vw-footer-lead">{t.footer.lead}</p>
                </m.div>
              </AnimatePresence>

              <div className="vw-footer-cta-side">
                <div className="vw-footer-actions">
                  {downloadUrl ? (
                    <a className="vw-btn-download" href={downloadUrl} download>
                      <span className="vw-btn-bloom" aria-hidden="true" />
                      <span className="vw-btn-icon">
                        <Download size={18} strokeWidth={2.1} aria-hidden="true" />
                      </span>
                      <span className="vw-btn-label">
                        <strong>{t.footer.downloadLabel}</strong>
                        <small>{t.footer.downloadSub}</small>
                      </span>
                    </a>
                  ) : (
                    <button
                      className="vw-btn-download"
                      type="button"
                      onClick={onDownloadFallback}
                    >
                      <span className="vw-btn-bloom" aria-hidden="true" />
                      <span className="vw-btn-icon">
                        <Download size={18} strokeWidth={2.1} aria-hidden="true" />
                      </span>
                      <span className="vw-btn-label">
                        <strong>{t.footer.downloadLabel}</strong>
                        <small>{t.footer.downloadSub}</small>
                      </span>
                    </button>
                  )}

                  <button
                    className="vw-btn-support"
                    type="button"
                    onClick={onOpenSupport}
                  >
                    <Heart size={16} aria-hidden="true" />
                    <span>{t.footer.supportLabel}</span>
                  </button>
                </div>

                <p className="vw-footer-meta">{t.footer.metaNote}</p>
              </div>
            </InOutReveal>

            <div className="vw-footer-bar">
              <div className="vw-footer-brand">
                <img
                  className="vw-footer-logo"
                  src={logoNew}
                  width="3840"
                  height="1132"
                  alt="VanoWorship"
                  loading="lazy"
                  decoding="async"
                />
                <span>{t.footer.footerLeft}</span>
              </div>

              <div className="vw-footer-links">
                <a className="vw-footer-link" href={altLangHref}>
                  {t.footer.altLangLabel}
                </a>
                <a className="vw-footer-link" href={portfolioHref}>
                  <span>{t.footer.footerLink}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="vw-footer-wordmark-stage" aria-hidden="true">
              <InOutReveal as="div" distance={22} scale={0.97}>
                <div className="vw-footer-wordmark">
                  <span>Vano</span>
                  <em>Worship</em>
                </div>
              </InOutReveal>
            </div>
          </footer>
          </div>
        </div>
      </div>

      <FeatureLightbox
        active={activePreview}
        reduceMotion={reduceMotion}
        onDismiss={handleDismissPreview}
      />
    </section>
  );
});
