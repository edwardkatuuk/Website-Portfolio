const cinema = document.querySelector('#cinema')
const video = cinema.querySelector('video')
const error = cinema.querySelector('[role="alert"]')
const title = cinema.querySelector('#now')

const hero = document.querySelector('.hero-preview')
let visible = true
let resumeHero = false

// Suspend the trailer off screen without undoing a visitor's manual pause.
function syncHero() {
  if (!hero) return
  if (!visible || document.hidden || cinema.open) {
    if (!hero.paused) {
      resumeHero = true
      hero.pause()
    }
  } else if (resumeHero) {
    resumeHero = false
    hero.play().catch(() => {}) // Native controls remain available if autoplay is blocked.
  }
}
if (hero) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncHero()
  }).observe(hero)
  hero.addEventListener('play', syncHero)
}
cinema.querySelector('.close').onclick = () => cinema.close()
cinema.onclick = event => {
  if (event.target !== cinema) return
  const {top,bottom,left,right} = cinema.getBoundingClientRect()
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) cinema.close()
}

// Individual loops load only when selected.
const reel = cinema.querySelectorAll('.reel button')
document.querySelectorAll('[data-video]').forEach((button, index) => {
  function playClip() {
    if (!cinema.open) cinema.showModal()
    syncHero()
    const { video: clip, title: name } = button.dataset
    const { assets, pack } = (button.closest('[data-assets]') || cinema).dataset
    error.hidden = true
    video.src = assets + '/' + clip + '.mp4'
    video.loop = video.muted = Boolean(name)
    title.textContent = pack + ' · ' + (name || 'Trailer')
    video.setAttribute('aria-label',title.textContent)
    reel.forEach((item,i) => item.setAttribute('aria-pressed',String(i === index)))
    video.play().catch(e => {
      if (e.name !== 'AbortError' && cinema.open) error.hidden = false
    })
  }
  button.onclick = playClip
  if (reel[index]) reel[index].onclick = playClip
})
cinema.onclose = () => {
  video.pause()
  video.removeAttribute('src')
  video.load()
  syncHero()
}
video.onerror = () => { if (cinema.open) error.hidden = false }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) video.pause()
  syncHero()
})
