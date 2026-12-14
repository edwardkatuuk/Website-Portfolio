import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { mountLight } from './light'

gsap.registerPlugin(ScrollTrigger)

export function useStage(moving) {
  const entered = useRef(false)
  const elapsedRef = useRef(0)
  const lightsRef = useRef({ hero: null, footer: null })

  useLayoutEffect(() => {
    const header = document.querySelector('header')
    const hero = document.querySelector('.hero')
    const footer = document.querySelector('footer')
    const sections = [...document.querySelectorAll('nav a')]
    const syncNav = () => {
      header.classList.toggle('solid', scrollY > 35)
      const active = footer.getBoundingClientRect().top > innerHeight * .5 &&
        sections.findLast(a => document.querySelector(a.hash).getBoundingClientRect().top <= 120)
      sections.forEach(a => {
        if (a === active) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    }
    syncNav()
    const nav = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: syncNav, onRefresh: syncNav })

    const heroLight = mountLight(hero.querySelector('.light'), { mode: 0 })
    const footerLight = mountLight(footer.querySelector('.light'), { mode: 1 })
    lightsRef.current = { hero: heroLight, footer: footerLight }

    const resize = new ResizeObserver(() => ScrollTrigger.refresh())
    resize.observe(document.querySelector('main'))
    return () => {
      nav.kill()
      resize.disconnect()
      heroLight?.destroy()
      footerLight?.destroy()
      lightsRef.current = { hero: null, footer: null }
    }
  }, [])

  useLayoutEffect(() => {
    if (!moving) return
    let disposed = false, sculpture, smooth
    let heroVisible = true, footerVisible = false
    const state = { cue: 0, x: 0, y: 0 }
    const footerState = { progress: 0 }
    const pointer = { x: 0, y: 0 }
    const hero = document.querySelector('.hero')
    const footer = document.querySelector('footer')
    const heroLightEl = hero.querySelector('.light')

    const heroObserver = new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting })
    heroObserver.observe(heroLightEl)
    const footerObserver = new IntersectionObserver(([entry]) => { footerVisible = entry.isIntersecting })
    footerObserver.observe(footer)

    const desktop = matchMedia('(hover: hover) and (pointer: fine)').matches
    const point = event => {
      pointer.x = event.clientX / innerWidth * 2 - 1
      pointer.y = event.clientY / innerHeight * 2 - 1
    }
    const reset = () => { pointer.x = pointer.y = 0 }
    if (desktop) {
      smooth = new Lenis({ lerp: .135, anchors: true, smoothWheel: true })
      smooth.on('scroll', ScrollTrigger.update)
      hero.addEventListener('pointermove', point)
      hero.addEventListener('pointerleave', reset)
    }
    import('./sculpture').then(({ mountSculpture }) => {
      if (!disposed) sculpture = mountSculpture(hero.querySelector('.chrome'))
    }).catch(() => { /* Keep the vector mark on devices without WebGL. */ })

    let lastFrame = 0
    const tick = (time, dt) => {
      smooth?.raf(time * 1000)
      if (document.hidden || (!heroVisible && !footerVisible)) return
      if (lastFrame && time - lastFrame < (desktop ? .012 : .026)) return
      const delta = lastFrame ? Math.min(time - lastFrame, .05) : 0
      lastFrame = time
      elapsedRef.current += delta

      const response = Math.min(1, dt * .005)
      state.x += (pointer.x - state.x) * response
      state.y += (pointer.y - state.y) * response

      if (heroVisible) {
        sculpture?.draw(elapsedRef.current, state.x, state.y, state.cue)
        lightsRef.current.hero?.draw(elapsedRef.current, state.x, state.y, state.cue)
      }
      if (footerVisible) {
        lightsRef.current.footer?.draw(elapsedRef.current, 0, 0, footerState.progress)
      }
    }
    gsap.ticker.add(tick)
    const ctx = gsap.context(() => {
      if (!entered.current && scrollY < 160 && !location.hash) {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('header .bar', { y: -12, opacity: 0, duration: .85, clearProps: 'transform,opacity' }, 0)
          .from('.stage-art .light', { opacity: 0, duration: 1.4, ease: 'power2.out', clearProps: 'opacity' }, 0)
          .fromTo('.sculpture',
            { scale: .84, rotation: -8, opacity: 0 },
            { scale: 1, rotation: 0, opacity: 1, duration: 1.45, clearProps: 'transform' }, .06)
          .from('.billboard .version-tag', { opacity: 0, y: 12, duration: .85, clearProps: 'transform,opacity' }, .08)
          .from('.line > span', { yPercent: 105, opacity: 0, stagger: .1, duration: 1.05, clearProps: 'transform,opacity' }, .12)
          .from('.billboard p, .billboard .actions', { opacity: 0, y: 20, stagger: .1, duration: .9, clearProps: 'transform,opacity' }, .42)
          .from('.cue', { opacity: 0, y: 14, duration: .85, clearProps: 'transform,opacity' }, .62)
      }
      entered.current = true
      const stacked = matchMedia('(max-width: 760px), (max-aspect-ratio: 9/10)')
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: hero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true,
        },
      })
        .to(state, { cue: 1, duration: 1 }, 0)
        .to('.object-scroll', { yPercent: () => stacked.matches ? 4 : 35, duration: 1 }, 0)
        .to('.object-scroll', { opacity: 0, duration: .63 }, 0)
        .to('.billboard', { yPercent: () => stacked.matches ? 0 : -14, duration: .55 }, 0)
        .to('.cue', { yPercent: -45, duration: .3 }, 0)

      const panels = gsap.timeline({
        defaults: { ease: 'power1.inOut' },
        scrollTrigger: {
          trigger: '.screens', start: 'top bottom', end: 'center 48%', scrub: .35, invalidateOnRefresh: true,
        },
      })
      panels.from('.screens figure:first-child', { rotationY: desktop ? 30 : 0, rotationX: 15, yPercent: 18, scale: .9 }, 0)
        .from('.screens figure:last-of-type', { rotationY: desktop ? -30 : 0, rotationX: 15, yPercent: 26, scale: .9 }, .05)
      gsap.from('.screens', { opacity: 0, duration: .9, ease: 'power2.out', clearProps: 'opacity', scrollTrigger: { trigger: '.screens', start: 'top 94%', once: true } })

      // Smooth, calm entrance reveals for every component after the Statement text
      const reveal = (targets, trigger, opts = {}) => {
        gsap.from(targets, {
          opacity: 0,
          y: opts.y ?? 20,
          scale: opts.scale ?? 1,
          duration: opts.duration ?? .92,
          stagger: opts.stagger ?? 0,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger, start: opts.start ?? 'top 88%', once: true },
        })
      }

      reveal('.statement li', '.statement ul', { y: 18, stagger: .08, duration: .85, start: 'top 92%' })
      reveal('#features .section-head > *', '#features .section-head', { y: 24, stagger: .12, duration: .95 })
      reveal('#features .choice', '#features .catalog', { y: 18, stagger: .055, duration: .85, start: 'top 88%' })
      reveal('#features .slide-stage', '#features .catalog', { y: 24, scale: .985, duration: 1.0, start: 'top 86%' })
      reveal('#faq h2', '#faq', { y: 24, duration: .95 })
      reveal('#faq .answer', '#faq', { y: 18, stagger: .075, duration: .88, start: 'top 85%' })
      reveal('footer h2, footer .actions, footer > .wrap > p, footer .credits', 'footer', {
        y: 22,
        stagger: .1,
        duration: .98,
        start: 'top 88%',
      })

      gsap.to(footerState, {
        progress: 1,
        ease: 'none',
        scrollTrigger: { trigger: footer, start: 'top bottom', end: 'bottom bottom', scrub: true },
      })
    })
    return () => {
      disposed = true
      gsap.ticker.remove(tick)
      heroObserver.disconnect()
      footerObserver.disconnect()
      hero.removeEventListener('pointermove', point)
      hero.removeEventListener('pointerleave', reset)
      smooth?.destroy()
      sculpture?.destroy()
      ctx.revert()
    }
  }, [moving])
}
