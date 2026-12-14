export const TEXT_COMPLETE = .92
const TEXT_START = .525

const smooth = (start,end,p) => {
  const v = Math.min(1,Math.max(0,(p-start)/(end-start)))
  return v*v*(3-2*v)
}
const lerp = (a,b,t) => a+(b-a)*t
const transform = (el,x,y,k) => {
  el.style.transform = 'translate3d('+x+'px,'+y+'px,0) scale('+k+')'
}

// Measure in units of the rear wall distance. Each cutout has a real depth and
// a fixed position in the room, so the camera can pass the row without a dissolve.
export function mountCamera(hero, moving) {
  const wall = hero.querySelector('.set')
  const heading = hero.querySelector('h1')
  const glow = hero.querySelector('.cross-light')
  const cross = glow?.querySelector('svg')
  const message = hero.querySelector('.projection')
  const scrim = hero.querySelector('.vignette')
  const rows = Array.from(hero.querySelectorAll('.row'))
  const narrow = matchMedia('(max-width:760px), (max-aspect-ratio:9/10)')
  let w,h,wallW,wallH,portrait,tiers,screenY,stop,wallStop,shortfall
  let visible = false
  let previous = [0,0,0,0]
  const lights = hero.querySelector('.rig')
  function project(progress,x,y,time) {
    if (!w || !h) return
    previous = [progress,x,y,time]
    const p = smooth(0,1,progress)
    const approach = smooth(.05,1,progress)
    const travel = p*stop
    const zoom = 1/(1-p*wallStop)
    // A slight lateral crane move on the way in. All rows use this same camera.
    const slide = w*(.015*Math.sin(p*7.4)*Math.sin(Math.PI*p) + x*.006*(1-p))
    const lift = h*(.012*Math.sin(p*5.8) + y*.004*(1-p))
    const aim = lerp(screenY,h*(portrait ? .454 : .43),approach)
      + shortfall*.57*smooth(0,.35,progress)
    const center = w*(.5+.009*Math.sin(approach*Math.PI))
    const left = center-(wallW*.501+slide)*zoom
    const top = aim-(wallH*.526+lift)*zoom
    transform(wall,left,top,zoom)
    const eye = h*(portrait ? .54 : .635)
    for (const tier of tiers) {
      const {el,z,width,startY,bias} = tier
      const near = z-travel
      if(near < z*.225) {
        el.style.visibility = 'hidden'
        continue
      }
      el.style.visibility = 'visible'
      const scale = z/near
      const posX = center+(bias*width-slide/z-width*.5)*scale
      const posY = eye+((startY-eye)-lift/z+approach*h*.12)*scale
      transform(el,posX,posY,scale)
      el.style.opacity = 1-smooth(2.3,4.15,scale)
    }
    if (!moving) return
    const title = smooth(.015,.215,progress)
    const light = smooth(.16,.33,progress)
    const fade = smooth(.435,.57,progress)
    heading.style.opacity = 1-title
    heading.style.transform = 'translate3d(0,'+(-title*11)+'%,0) scale('+(1-.12*title)+')'
    // Light fills the wall even while the cross itself is still growing.
    glow.style.opacity = smooth(.155,.265,progress)*(1-smooth(.46,.575,progress))
    glow.style.setProperty('--sweep',lerp(-3,3,smooth(.155,.575,progress))+'deg')
    cross.style.opacity = smooth(.175,.235,progress)*(1-smooth(.435,.55,progress))
    cross.style.transform = 'scale('+(.88+.12*light+.05*fade)+')'
    // Each word takes a quarter of the reveal to come into focus, in either direction.
    const reveal = Math.max(0,Math.min(1,(progress-TEXT_START)/(TEXT_COMPLETE-TEXT_START)))
    message.style.setProperty('--reveal',reveal)
    scrim.style.opacity = 1-.52*light
    lights.style.opacity = .73+.26*Math.cos(time*1.6)
  }
  function measure(){
    w = hero.clientWidth
    h = hero.clientHeight
    shortfall = Math.max(0,h-window.innerHeight)
    wallW = wall.offsetWidth
    wallH = wall.offsetHeight
    portrait = narrow.matches
    screenY = h*(portrait ? .358 : .419)
    stop = portrait ? .584 : .627
    // Keep the full camera travel through the crowd. Frame the stage separately
    // so the LED wall fits between the lights and the musicians on wide screens.
    const fitHeight = 1.78*(h-shortfall)/wallH
    const fitWidth = .93*w/(.4682*wallW)
    const stageZoom = Math.max(1.02*w/wallW,Math.min(fitHeight,fitWidth))
    wallStop = portrait ? stop : 1-1/stageZoom
    // Apparent positions of the heads on the opening frame, far to near.
    const baseWidth = portrait ? Math.max(w,.51*h) : Math.max(1.01*w,1.35*h)
    const layout = portrait ? [
      [.51,.97,.502,.59,0], [.397,.96,.548,.56,.018],
      [.267,.94,.617,.584,-.014], [.147,1,.619,.555,0],
    ] : [
      [.584,.90,.668,.59,0], [.447,.80,.714,.56,.014],
      [.326,.93,.755,.586,-.02], [.177,1.08,.787,.555,.012],
    ]
    tiers = layout.map(([z,scale,headY,headUV,bias],i)=>{
      const el = rows[i]
      const width = portrait && i===3 ? Math.max(w*1.6,h*1.26) : baseWidth*scale
      el.style.width = width+'px'
      return {el,z,width,startY:h*headY-width*(941/1672)*headUV,bias}
    })
    project(...previous)
  }
  const resize = new ResizeObserver(measure)
  resize.observe(hero)
  resize.observe(wall)
  measure()
  const visibility = new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting
    hero.classList.toggle('outside',!visible)
  })
  visibility.observe(hero)
  return {
    project,
    get visible(){return visible},
    destroy(){
      visibility.disconnect()
      resize.disconnect()
      for(const el of [heading,glow,cross,message,lights,scrim]) el?.removeAttribute('style')
    },
  }
}
