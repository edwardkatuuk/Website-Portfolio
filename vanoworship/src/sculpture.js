import { Scene, PerspectiveCamera, WebGLRenderer, Shape, ExtrudeGeometry, Mesh, ShaderMaterial } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// The two upper scallops and lower arch share the same unit as the left notch.
function monogram() {
  const s = new Shape()
  s.moveTo(-3, 2)
  s.bezierCurveTo(-2.45, 2, -2, 1.55, -2, 1)
  s.lineTo(-2, -.5)
  s.bezierCurveTo(-2, -1.167, -1, -1.167, -1, -.5)
  s.lineTo(-1, 1)
  s.bezierCurveTo(-1, 1.55, -.55, 2, 0, 2)
  s.lineTo(0, 1.5)
  s.bezierCurveTo(0, .86, .92, .83, 1, 1.43)
  s.bezierCurveTo(1.08, .83, 2, .86, 2, 1.5)
  s.lineTo(2, 2)
  s.lineTo(3, 2)
  s.lineTo(3, -1)
  s.bezierCurveTo(3, -1.55, 2.55, -2, 2, -2)
  s.bezierCurveTo(2, -.667, 0, -.667, 0, -2)
  s.lineTo(-2, -2)
  s.bezierCurveTo(-2.55, -2, -3, -1.55, -3, -1)
  s.closePath()
  const raw = new ExtrudeGeometry(s, {
    depth: .82, curveSegments: 36, bevelSize: .068, bevelThickness: .085, bevelSegments: 10,
  })
  raw.translate(0, 0, -.41)
  raw.deleteAttribute('normal')
  raw.deleteAttribute('uv')
  const shape = mergeVertices(raw)
  shape.computeVertexNormals()
  raw.dispose()
  return shape
}

// Reflections of long studio strip lights over a satin face and polished edges.
const silver = {
  vertexShader: `
    varying vec3 point, eye, norm;
    void main() {
      point = position;
      vec4 p = modelViewMatrix * vec4(position, 1.);
      eye = -p.xyz;
      norm = normalMatrix * normal;
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: `
    varying vec3 point, eye, norm;
    float beam(float x, float spread) { return exp(-abs(x)*spread); }
    float grain(vec2 p) {
      vec3 t = fract(p.xyx * .1031);
      t += dot(t, t.yzx + 33.33);
      return fract((t.x + t.y) * t.z);
    }
    void main(){
      vec3 n = normalize(norm);
      vec3 v = normalize(eye);
      vec3 r = reflect(-v,n);
      float rim = 1. - max(0., dot(n,v));
      float x = point.x, y = point.y;
      float u = x*.23 - y*.39 + r.x*.76 + .06*sin(y*2.);
      float face = .17 + .77*smoothstep(-.36,1.1,-u);
      face += .14*beam(u+.37,4.) + .28*beam(u-1.16,3.);
      face += .10*y - .05*x + .09*sin(u*4.);
      face += .19*beam(y+.4*x+1.75+r.y,.9);
      float reflection = r.y+.27*r.x+.14*r.z + y*.08;
      float edge = .035 + .38*pow(abs(r.x),4.);
      edge += .95*beam(reflection-.38,8.) + .84*beam(reflection+.59,11.);
      edge += .95*beam(r.x-.8,17.) + .64*beam(r.x+.55,14.);
      edge += .67*beam(reflection+.08,24.) + .35*pow(rim,3.);
      float z = abs(point.z);
      float cut = smoothstep(.405,.412,z);
      float rib = .5+.5*cos(point.z*55.);
      edge = mix(edge*(.59+.32*rib)+.09*rib,edge,cut);
      edge += .46*beam(z-.397,130.) + .65*beam(z-.475,155.);
      float lum = mix(edge,face,smoothstep(.484,.495,z));
      lum += (grain(gl_FragCoord.xy)-.5)*.048;
      gl_FragColor = vec4(vec3(clamp(lum,.015,1.)),1.);
    }`,
}

export function mountSculpture(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) return
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, .1, 50)
  camera.position.z = 14.7
  const mark = new Mesh(monogram(), new ShaderMaterial(silver))
  scene.add(mark)
  let last = [0, 0, 0, 0]
  let prevSide = 0
  function draw(t = 0, x = 0, y = 0, cue = 0) {
    last = [t, x, y, cue]
    mark.rotation.set(.21 + y*.16 + .05*Math.sin(t*.6) - cue*.35,
      -.43 + x*.27 + .12*Math.sin(t*.48) + cue*1.35,
      .145 + .034*Math.sin(t*.7) - cue*.22, 'YXZ')
    mark.position.y = .105 * Math.sin(.91*t)
    renderer.render(scene,camera)
  }
  const resize = new ResizeObserver(() => {
    const side = Math.min(1250, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)))
    if (side <= 0) return
    if (side !== prevSide) {
      prevSide = side
      renderer.setSize(side, side, false)
    }
    draw(...last)
    canvas.classList.add('ready')
  })
  resize.observe(canvas)
  canvas.addEventListener('webglcontextlost', () => canvas.classList.remove('ready'))
  return {
    draw,
    destroy() {
      resize.disconnect()
      mark.material.dispose()
      mark.geometry.dispose()
      renderer.dispose()
      canvas.classList.remove('ready')
    },
  }
}
