import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { mountCamera, TEXT_COMPLETE } from './camera'

gsap.registerPlugin(ScrollTrigger)

const PAGE_LERP = .135
const STAGE_LERP = .082

export function useStage(moving) {
  const entered = useRef(false)
  const elapsedRef = useRef(0)

  useLayoutEffect(() => {
    const header = document.querySelector('header')
    const footer = document.querySelector('footer')
    const walk = document.querySelector('.walk')
    const sections = [...document.querySelectorAll('#nav a')].map(link => ({
      link, section: document.querySelector(link.dataset.section || link.hash)
    }))
    const syncNav = () => {
      header.classList.toggle('solid', scrollY > 35)
      header.classList.toggle('in-hall', walk.getBoundingClientRect().bottom > innerHeight*.75)
      const active = footer.getBoundingClientRect().top > innerHeight * .5 &&
        sections.findLast(({section}) => section.getBoundingClientRect().top <= 120)
      sections.forEach(({link}) => {
        if (link === active?.link) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      })
    }
    syncNav()
    const nav = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: syncNav, onRefresh: syncNav })


    const resize = new ResizeObserver(() => ScrollTrigger.refresh())
    resize.observe(document.querySelector('main'))
    return () => {
      nav.kill()
      resize.disconnect()
    }
  }, [moving])

  useLayoutEffect(() => {
    const hero = document.querySelector('.hero')
    const camera = mountCamera(hero, moving)
    if (!moving) return camera.destroy
    let smooth, ctxCleanup
    const state = {cue:0, x:0, y:0}
    const pointer = {x:0,y:0}

    const desktop = matchMedia('(hover: hover) and (pointer: fine)').matches
    const point = event => {
      pointer.x = event.clientX / innerWidth * 2 - 1
      pointer.y = event.clientY / innerHeight * 2 - 1
    }
    const reset = () => { pointer.x = pointer.y = 0 }
    if (desktop) {
      smooth = new Lenis({ lerp: PAGE_LERP, anchors: {lerp:PAGE_LERP}, smoothWheel: true })
      smooth.on('scroll', ScrollTrigger.update)
      hero.addEventListener('pointermove', point)
      hero.addEventListener('pointerleave', reset)
    }
    let lastFrame = 0
    const tick = time => {
      smooth?.raf(time * 1000)
      if (!camera.visible || document.hidden) return
      const delta = Math.min(time-lastFrame,.05)
      lastFrame = time
      elapsedRef.current += delta
      const response = Math.min(1,delta*5)
      state.x += (pointer.x-state.x)*response
      state.y += (pointer.y-state.y)*response
      camera.project(state.cue,state.x,state.y,elapsedRef.current)
    }
    gsap.ticker.add(tick)
    const ctx = gsap.context(() => {
      if (!entered.current && scrollY < 160 && !location.hash) {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('header .bar', { y: -12, opacity: 0, duration: .85, clearProps: 'transform,opacity' }, 0)
          .from('.version-tag',{x:-18,opacity:0,duration:.8,clearProps:'transform,opacity'},.06)
          .from('.auditorium', {opacity:.3,scale:1.065,duration:1.65,clearProps:'transform,opacity'},0)
          .from('.line > span', { yPercent: 105, opacity: 0, stagger: .1, duration: 1.05, clearProps: 'transform,opacity' }, .12)
          .from('.billboard p, .billboard .actions', { opacity: 0, y: 20, stagger: .1, duration: .9, clearProps: 'transform,opacity' }, .42)
          .from('.scroll-hint', { opacity: 0, y: 14, duration: .85, clearProps: 'transform,opacity' }, .62)
      }
      entered.current = true
      const stacked = matchMedia('(max-width: 760px), (max-aspect-ratio: 9/10)')
      const catalog = document.querySelector('.catalog')
      // Tilt the entire stack, leaving the screenshot and zoom action on one plane.
      if (desktop) {
        const tilt = event => {
          const stack = catalog.querySelector('.plate-stack')
          if (!stack || stacked.matches) return
          const rect = stack.parentElement.getBoundingClientRect()
          const over = event.target.closest('.plate-stack')
          const x = over ? (event.clientX-rect.left)/rect.width - .5 : 0
          const y = over ? (event.clientY-rect.top)/rect.height - .5 : 0
          gsap.to(stack,{rotationY:x*13,rotationX:-y*10,overwrite:'auto',duration:.72,ease:'power3.out'})
        }
        catalog.addEventListener('pointermove',tilt)
        catalog.addEventListener('pointerleave',tilt)
        ctxCleanup = () => {
          catalog.removeEventListener('pointermove',tilt)
          catalog.removeEventListener('pointerleave',tilt)
          const stack = catalog.querySelector('.plate-stack')
          if (stack) {
            gsap.killTweensOf(stack)
            stack.style.removeProperty('transform')
          }
        }
      }
      const controls = hero.querySelectorAll('.billboard,.cue')
      const syncJourney = ({progress}) => {
        controls.forEach(el=>{ el.inert=progress>.135 })
        if (!smooth) return
        // Ease out of the heavier wheel response after the last word is visible.
        const release = Math.max(0,(progress-TEXT_COMPLETE)/(1-TEXT_COMPLETE))
        smooth.options.lerp = STAGE_LERP + (PAGE_LERP-STAGE_LERP)*release*release*(3-2*release)
      }
      const journey = gsap.timeline({
        defaults:{ease:'none'},
        scrollTrigger:{
          trigger:'.walk', start:()=>Math.max(0,hero.offsetHeight-innerHeight),
          end:'bottom bottom',scrub:desktop ? .5 : .42,invalidateOnRefresh:true,
          onUpdate:syncJourney,onRefresh:syncJourney,
        },
      })
      journey.to(state,{cue:1,duration:1},0)
        .to('.billboard',{opacity:0,y:32,duration:.14},0)
        .to('.cue',{opacity:0,duration:.12},0)
      gsap.from('.encore',{scale:1.25,yPercent:12,ease:'none',scrollTrigger:{
        trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true,
      }})

      const panels = gsap.timeline({
        defaults: { ease: 'power1.inOut' },
        scrollTrigger: {
          trigger: '.screens', start: 'top bottom', end: 'center 48%', scrub: .35, invalidateOnRefresh: true,
        },
      })
      panels.from('.screens figure:first-child', {
        rotationY:()=>stacked.matches ? 0 : 63,rotationX:15,xPercent:()=>stacked.matches ? 0 : 26,
        yPercent:8,scale:.76,opacity:.25,
      },0).from('.screens figure:last-of-type', {
        rotationY:()=>stacked.matches ? 0 : -63,rotationX:15,xPercent:()=>stacked.matches ? 0 : -26,
        yPercent:15,scale:.76,opacity:.25,
      },.025)

      // Entrance reveals below the demo screens.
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

    })
    return () => {
      camera.destroy()
      hero.querySelectorAll('.billboard,.cue').forEach(el=>{ el.inert=false })
      ctxCleanup?.()
      gsap.ticker.remove(tick)
      hero.removeEventListener('pointermove', point)
      hero.removeEventListener('pointerleave', reset)
      smooth?.destroy()
      ctx.revert()
    }
  }, [moving])
}
