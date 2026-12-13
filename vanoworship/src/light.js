// Animated WebGL stage shader: atmospheric glow, volumetric rays, floating dust,
// and harmonic light filaments, with smooth edge envelopes and 2D fallback.

const quadVert = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`

const stageFrag = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uMode;       // 0 = hero, 1 = footer
  uniform float uStacked;    // 0 = desktop, 1 = stacked / mobile
  uniform float uBleed;      // fraction of canvas below hero bottom (e.g. 0.22)

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float dustLayer(vec2 p, float scale, float density, float t) {
    vec2 q = p * scale;
    vec2 cell = floor(q);
    vec2 f = fract(q);
    float rnd = hash12(cell);
    if (rnd < density) return 0.0;
    vec2 offset = vec2(
      hash12(cell + 19.3),
      hash12(cell + 73.7)
    ) * 0.64 + 0.18;
    offset.x += 0.07 * sin(t * 0.65 + rnd * 28.0);
    offset.y += 0.07 * cos(t * 0.52 + rnd * 19.0);
    float d = length(f - offset);
    float r = mix(0.035, 0.085, fract(rnd * 17.3));
    float twinkle = 0.55 + 0.45 * sin(t * (0.9 + fract(rnd * 9.1) * 1.6) + rnd * 40.0);
    float sizeFactor = pow(fract(rnd * 31.7), 2.5);
    return smoothstep(r, r * 0.15, d) * twinkle * (0.25 + 0.75 * sizeFactor);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(1.0, uResolution.y);

    // Map canvas UV to hero stage UV (top 1 - uBleed = hero; bottom uBleed = fade tail)
    float hY = (uv.y - uBleed) / max(0.001, 1.0 - uBleed);
    vec2 hUv = vec2(uv.x, hY);

    float lum = 0.0;
    float t = uTime;
    float breath = 1.0 + 0.055 * sin(t * 0.42);

    if (uMode < 0.5) {
      // --- HERO STAGE ---
      vec2 ptr = uPointer * (1.0 - uStacked) * (1.0 - uScroll);
      vec2 spotCenter = mix(vec2(0.77, 0.53), vec2(0.51, 0.58), uStacked)
        + vec2(ptr.x * 0.028, -ptr.y * 0.020);
      vec2 floorCenter = mix(vec2(0.74, 0.29), vec2(0.50, 0.30), uStacked)
        + vec2(ptr.x * 0.020, -ptr.y * 0.008);

      // Soft studio halo behind floating monogram
      vec2 spotRadius = mix(vec2(0.36, 0.48), vec2(0.48, 0.44), uStacked);
      vec2 dSpot = (hUv - spotCenter) / spotRadius;
      float spotGlow = exp(-dot(dSpot, dSpot) * 2.15) * mix(0.24, 0.21, uStacked) * breath;

      // Subtle floor reflection grazing the wave crest
      vec2 floorRadius = mix(vec2(0.24, 0.07), vec2(0.32, 0.052), uStacked);
      vec2 dFloor = (hUv - floorCenter) / floorRadius;
      float floorGlow = exp(-dot(dFloor, dFloor) * 2.4) * mix(0.11, 0.13, uStacked)
        * (0.94 + 0.06 * sin(t * 0.6 + 1.1));

      // Upper diagonal stage glow (sourced from top-right rig)
      vec2 topOrigin = mix(vec2(0.92, 1.12), vec2(0.76, 1.10), uStacked);
      vec2 dTop = (hUv - topOrigin) / mix(vec2(0.38, 0.88), vec2(0.52, 0.78), uStacked);
      float topGlow = exp(-dot(dTop, dTop) * 1.95) * mix(0.16, 0.09, uStacked);

      // Animated volumetric diagonal shafts
      float beamOriginX = mix(0.92, 0.68, uStacked) + ptr.x * 0.03;
      float beamSlant = mix(0.62, 0.40, uStacked);
      float rayX = (hUv.x - beamOriginX) * aspect - (1.06 - hUv.y) * beamSlant;

      float s1 = vnoise(vec2(rayX * 4.8 + t * 0.055, hUv.y * 0.55 - t * 0.025));
      float s2 = vnoise(vec2(rayX * 12.5 - t * 0.085, hUv.y * 1.1 + t * 0.03));
      float s3 = vnoise(vec2(rayX * 26.0 + t * 0.12, 3.7));
      float shaftPattern = pow(clamp(s1 * 0.44 + s2 * 0.36 + s3 * 0.20, 0.0, 1.0), 1.95);

      float coneWidth = mix(0.42, 0.54, 1.0 - clamp(hUv.y, 0.0, 1.0));
      float coneMask = exp(-pow(rayX / coneWidth, 2.0) * 1.85);
      float shaftVert = smoothstep(0.14, 0.62, hUv.y) * mix(0.55, 1.0, smoothstep(1.04, 0.86, hUv.y));
      float shafts = shaftPattern * coneMask * shaftVert * mix(0.185, 0.10, uStacked);

      // Floating dust motes drifting through the illuminated cone
      float beamZone = clamp(coneMask * 0.85 + spotGlow * 2.2, 0.0, 1.0);
      float dust = 0.0;
      if (beamZone > 0.03 && hUv.y > 0.02 && hUv.y < 0.99) {
        vec2 dp = vec2(hUv.x * aspect, hUv.y);
        vec2 drift1 = vec2(-t * 0.008, t * 0.015);
        vec2 drift2 = vec2(t * 0.005, t * 0.011);
        dust += dustLayer(dp + drift1, 18.0, 0.84, t) * 0.48;
        dust += dustLayer(dp + drift2 + 4.3, 31.0, 0.87, t * 1.18) * 0.34;
        dust *= beamZone * smoothstep(0.02, 0.22, hUv.y) * smoothstep(0.99, 0.86, hUv.y);
      }

      // Smooth edge envelopes (eliminate all hard box edges)
      float scrollFade = mix(1.0, 0.34, smoothstep(0.0, 1.0, uScroll));
      float topFeather = mix(
        mix(0.55, 1.0, smoothstep(1.0, 0.88, uv.y)) * mix(1.0, smoothstep(0.92, 0.52, uv.y), uScroll),
        smoothstep(1.0, 0.78, uv.y),
        uStacked
      );
      float botFeather = mix(
        smoothstep(0.0, 0.26, uv.y),
        smoothstep(0.0, 0.25, uv.y),
        uStacked
      );
      float sideFeather = mix(1.0, smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x), uStacked);

      lum = (spotGlow + floorGlow + topGlow + shafts + dust * 0.58) * scrollFade * topFeather * botFeather * sideFeather;
    } else {
      // --- FOOTER STAGE ---
      // Smooth overhead sanctuary dome with strict top/side/bottom attenuation
      float entrance = 0.78 + 0.22 * smoothstep(0.0, 1.0, uScroll);
      vec2 domeCenter = vec2(0.50, mix(0.32, 0.38, entrance));
      vec2 domeRadius = mix(vec2(0.46, 0.44), vec2(0.75, 0.42), uStacked);
      vec2 dDome = (uv - domeCenter) / domeRadius;
      float domeGlow = exp(-dot(dDome, dDome) * 2.55) * 0.135 * breath * entrance;

      // Subtle downward center rays
      float rayX = (uv.x - 0.50) * aspect - (1.0 - uv.y) * 0.16;
      float s1 = vnoise(vec2(rayX * 5.2 + t * 0.045, uv.y * 0.6 - t * 0.02));
      float s2 = vnoise(vec2(rayX * 12.0 - t * 0.065, uv.y * 1.2));
      float shaftPattern = pow(clamp(s1 * 0.6 + s2 * 0.4, 0.0, 1.0), 1.9);
      float coneMask = exp(-pow(rayX / 0.55, 2.0) * 1.9);
      float shafts = shaftPattern * coneMask * smoothstep(0.15, 0.52, uv.y) * smoothstep(0.88, 0.52, uv.y) * 0.055;

      // Soft floating specks
      float dust = 0.0;
      float zone = clamp(domeGlow * 5.0, 0.0, 1.0);
      if (zone > 0.04) {
        vec2 dp = vec2(uv.x * aspect, uv.y);
        dust = dustLayer(dp + vec2(-t * 0.004, t * 0.011), 22.0, 0.87, t) * 0.24 * zone;
      }

      // Critical: fades completely to 0.0 well before top (uv.y = 1.0), bottom (uv.y = 0.0), and sides
      float env = smoothstep(0.96, 0.54, uv.y) * smoothstep(0.0, 0.10, uv.y)
        * smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x);
      lum = (domeGlow + shafts + dust) * env;
    }

    // Triangular PDF high-frequency dithering to eliminate 8-bit dark gradient banding
    float n1 = hash12(gl_FragCoord.xy + fract(t * 0.17) * 53.0);
    float n2 = hash12(gl_FragCoord.xy + 17.1 + fract(t * 0.13) * 37.0);
    float dither = (n1 + n2 - 1.0) / 255.0;

    float outLum = clamp(lum + dither * smoothstep(0.0, 0.014, lum), 0.0, 1.0);
    // Output premultiplied additive-over-ground: RGB === Alpha
    gl_FragColor = vec4(vec3(outLum), outLum);
  }
`

const waveVert = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  attribute vec2 aPos;     // (u along wave, side in {-1, +1})
  attribute vec4 aMeta;    // (z, layer, alpha, widthPx)

  uniform vec2 uResolution;
  uniform float uDpr;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uMode;
  uniform float uStacked;
  uniform float uBleed;

  varying float vSide;
  varying float vRadiusPx;
  varying float vHalfW;
  varying float vAlpha;
  varying vec2 vScreenUv;

  float bell(float x) {
    return exp(-x * x);
  }

  float waveHeight(float u, float z, float layer, float t, vec2 ptr) {
    float phase = layer * 1.8;
    float ptrBend = ptr.y * -0.018 * bell((u - 0.72) / 0.38);
    float ptrShift = ptr.x * 0.16;

    // Harmonic curves matched to original 2D stage light field, smoothly animated
    float yOrig = 0.808
      - 0.208 * bell((u - 1.03) / 0.18)
      + layer * 0.027
      + (0.052 + z * 0.063) * sin(u * 10.0 + phase + z * 1.8 - t * 0.34 + layer * 0.22 + ptrShift)
      + (0.021 + z * 0.049) * sin(u * 16.0 - phase + z * 2.1 + t * 0.23 - ptrShift * 0.6)
      - 0.044 * bell((u - 0.70) / 0.18)
      + z * 0.135
      + 0.008 * sin(u * 33.0 + z * 5.0 - t * 0.62);

    return (1.0 - yOrig) + ptrBend;
  }

  vec2 mapScreen(float u, float yNorm) {
    if (uMode < 0.5) {
      if (uStacked < 0.5) {
        float sx = u;
        float sy = mix(uBleed, 1.0, yNorm - 0.14 * uScroll);
        return vec2(sx, sy);
      } else {
        float sx = (u - 0.34) / 0.606;
        float sy = yNorm * 0.86 + 0.02 - 0.04 * uScroll;
        return vec2(sx, sy);
      }
    } else {
      float entrance = smoothstep(0.0, 1.0, uScroll);
      if (uStacked < 0.5) {
        float sx = u;
        float sy = yNorm * 0.94 + 0.01 - 0.03 * (1.0 - entrance);
        return vec2(sx, sy);
      } else {
        float sx = (u - 0.28) / 0.68;
        float sy = yNorm * 0.86;
        return vec2(sx, sy);
      }
    }
  }

  void main() {
    float u = aPos.x;
    float side = aPos.y;
    float z = aMeta.x;
    float layer = aMeta.y;

    vec2 ptr = uPointer * (1.0 - uStacked) * (1.0 - uScroll);
    float y0 = waveHeight(u, z, layer, uTime, ptr);
    float du = 0.007;
    float y1 = waveHeight(u + du, z, layer, uTime, ptr);

    vec2 p0 = mapScreen(u, y0);
    vec2 p1 = mapScreen(u + du, y1);

    vec2 px0 = p0 * uResolution;
    vec2 px1 = p1 * uResolution;
    vec2 diff = px1 - px0;
    float len = length(diff);
    vec2 tang = len > 0.0001 ? diff / len : vec2(1.0, 0.0);
    vec2 norm = vec2(-tang.y, tang.x);

    float halfW = 0.5 * aMeta.w * uDpr;
    float radiusPx = halfW + 0.70;
    vec2 finalPx = px0 + norm * (side * radiusPx);
    vec2 finalUv = finalPx / uResolution;

    vSide = side;
    vRadiusPx = radiusPx;
    vHalfW = halfW;
    vAlpha = aMeta.z;
    vScreenUv = finalUv;

    gl_Position = vec4(finalUv * 2.0 - 1.0, 0.0, 1.0);
  }
`

const waveFrag = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  varying float vSide;
  varying float vRadiusPx;
  varying float vHalfW;
  varying float vAlpha;
  varying vec2 vScreenUv;

  uniform float uScroll;
  uniform float uMode;
  uniform float uStacked;

  void main() {
    float dist = abs(vSide) * vRadiusPx;
    float aa = clamp(vHalfW + 0.5 - dist, 0.0, 1.0);
    if (aa <= 0.001) discard;

    // Horizontal luminance ramp matching light.js + CSS mask
    float x = clamp(vScreenUv.x, 0.0, 1.0);
    float ramp = mix(0.34, 0.14, smoothstep(0.0, 0.28, x));
    ramp = mix(ramp, 0.74, smoothstep(0.28, 0.50, x));
    ramp = mix(ramp, 1.00, smoothstep(0.50, 0.72, x));
    ramp = mix(ramp, 0.74, smoothstep(0.72, 0.87, x));
    ramp = mix(ramp, 0.48, smoothstep(0.87, 1.00, x));

    float env = 1.0;
    if (uMode < 0.5) {
      float xMask = mix(0.44, 0.37, smoothstep(0.0, 0.32, x));
      xMask = mix(xMask, 1.00, smoothstep(0.32, 0.61, x));
      if (uStacked < 0.5) {
        ramp *= xMask;
        float topFade = smoothstep(0.98, 0.84, vScreenUv.y)
          * mix(1.0, smoothstep(0.90, 0.50, vScreenUv.y), uScroll);
        float botFade = smoothstep(0.01, 0.22, vScreenUv.y);
        env = topFade * botFade * mix(1.0, 0.52, uScroll);
      } else {
        ramp = mix(0.55, 1.0, smoothstep(0.0, 0.55, x));
        env = smoothstep(0.01, 0.20, vScreenUv.y) * smoothstep(0.98, 0.72, vScreenUv.y);
      }
    } else {
      env = 0.56
        * smoothstep(0.92, 0.42, vScreenUv.y)
        * smoothstep(0.01, 0.11, vScreenUv.y)
        * smoothstep(0.0, 0.08, x)
        * smoothstep(1.0, 0.92, x);
    }

    float intensity = clamp(vAlpha * aa * ramp * env * 1.18, 0.0, 1.0);
    gl_FragColor = vec4(vec3(intensity), intensity);
  }
`

function compileShader(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s)
    return null
  }
  return s
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog)
    return null
  }
  return prog
}

function buildWaveGeometry() {
  const layers = 3
  const linesPerLayer = 92
  const segments = 96
  const totalLines = layers * linesPerLayer
  const ptsPerLine = segments + 1
  const vertsPerLine = ptsPerLine * 2

  const verts = new Float32Array(totalLines * vertsPerLine * 6)
  const indices = new Uint16Array(totalLines * segments * 6)

  let seed = 87
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  let vOff = 0
  let iOff = 0
  let baseVert = 0

  for (let layer = 0; layer < layers; layer++) {
    for (let i = 0; i < linesPerLayer; i++) {
      const z = i / linesPerLayer
      const widthPx = 0.74 + random() * 0.5
      const alpha = (0.055 + 0.24 * random() ** 3) * (1 - z) ** 0.75

      for (let s = 0; s < ptsPerLine; s++) {
        const u = -0.03 + (s / segments) * 1.06
        for (const side of [-1, 1]) {
          verts[vOff++] = u
          verts[vOff++] = side
          verts[vOff++] = z
          verts[vOff++] = layer
          verts[vOff++] = alpha
          verts[vOff++] = widthPx
        }
      }

      for (let s = 0; s < segments; s++) {
        const v0 = baseVert + s * 2
        const v1 = v0 + 1
        const v2 = v0 + 2
        const v3 = v0 + 3
        indices[iOff++] = v0
        indices[iOff++] = v1
        indices[iOff++] = v2
        indices[iOff++] = v2
        indices[iOff++] = v1
        indices[iOff++] = v3
      }
      baseVert += vertsPerLine
    }
  }

  return { verts, indices, indexCount: iOff }
}

// 2D Canvas fallback when WebGL is unavailable.
export function paintLight(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const width = 1800, height = 1000
  const resolution = Math.min(1.7, Math.max(0.75, (canvas.clientWidth * devicePixelRatio) / width))
  canvas.width = width * resolution
  canvas.height = height * resolution
  ctx.scale(resolution, resolution)
  let seed = 87
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const bell = x => Math.exp(-x * x)
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 1800; i++) {
    const x = random() * width, y = random() * height
    const a = random() ** 4 * (0.08 + 0.7 * bell((x - 1340) / 450))
    ctx.fillStyle = 'rgba(255,255,255,' + a + ')'
    ctx.beginPath()
    ctx.arc(x, y, 0.2 + 1.2 * random() ** 3, 0, Math.PI * 2)
    ctx.fill()
  }
  const fade = ctx.createLinearGradient(1500, 50, 1270, 715)
  fade.addColorStop(0, '#fff0')
  fade.addColorStop(0.25, '#fff5')
  fade.addColorStop(0.55, '#fff9')
  fade.addColorStop(1, '#fff0')
  ctx.fillStyle = fade
  for (let i = 0; i < 450; i++) {
    const x = 1510 + (random() + random() - 1) * 500
    const slant = (x - 1790) * 1.4 - 140
    ctx.globalAlpha = 0.002 + random() ** 4 * 0.021
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 15 + random() * 85, 0)
    ctx.lineTo(x + slant + random() * 210, 820)
    ctx.lineTo(x + slant, 820)
    ctx.fill()
  }
  const light = ctx.createLinearGradient(0, 0, width, 0)
  for (const [p, c] of [[0, '#fff5'], [0.28, '#fff2'], [0.5, '#fffb'], [0.72, '#ffff'], [0.87, '#fffb'], [1, '#fff7']]) {
    light.addColorStop(p, c)
  }
  ctx.strokeStyle = light
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 110; i++) {
      const z = i / 110, phase = layer * 1.8
      ctx.lineWidth = 0.74 + random() * 0.5
      ctx.globalAlpha = (0.05 + 0.24 * random() ** 3) * (1 - z) ** 0.75
      ctx.beginPath()
      for (let x = 0; x <= width; x += 4) {
        const u = x / width
        const y = 808 - 208 * bell((u - 1.03) / 0.18) + layer * 27 +
          (52 + z * 63) * Math.sin(u * 10 + phase + z * 1.8) +
          (21 + z * 49) * Math.sin(u * 16 - phase + z * 2.1) - 44 * bell((u - 0.7) / 0.18) +
          z * 135 + 8 * Math.sin(u * 33 + z * 5)
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }
}

export function mountLight(canvas, { mode = 0 } = {}) {
  const opts = { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true }
  const gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts)
  if (!gl) {
    paintLight(canvas)
    return null
  }

  const stageProg = createProgram(gl, quadVert, stageFrag)
  const waveProg = createProgram(gl, waveVert, waveFrag)
  if (!stageProg || !waveProg) {
    paintLight(canvas)
    return null
  }

  // Fullscreen quad buffer
  const quadBuf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

  // Wave mesh buffers
  const geo = buildWaveGeometry()
  const waveVbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, waveVbo)
  gl.bufferData(gl.ARRAY_BUFFER, geo.verts, gl.STATIC_DRAW)

  const waveIbo = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, waveIbo)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW)

  const stageLoc = {
    aPos: gl.getAttribLocation(stageProg, 'aPos'),
    uResolution: gl.getUniformLocation(stageProg, 'uResolution'),
    uTime: gl.getUniformLocation(stageProg, 'uTime'),
    uPointer: gl.getUniformLocation(stageProg, 'uPointer'),
    uScroll: gl.getUniformLocation(stageProg, 'uScroll'),
    uMode: gl.getUniformLocation(stageProg, 'uMode'),
    uStacked: gl.getUniformLocation(stageProg, 'uStacked'),
    uBleed: gl.getUniformLocation(stageProg, 'uBleed'),
  }

  const waveLoc = {
    aPos: gl.getAttribLocation(waveProg, 'aPos'),
    aMeta: gl.getAttribLocation(waveProg, 'aMeta'),
    uResolution: gl.getUniformLocation(waveProg, 'uResolution'),
    uDpr: gl.getUniformLocation(waveProg, 'uDpr'),
    uTime: gl.getUniformLocation(waveProg, 'uTime'),
    uPointer: gl.getUniformLocation(waveProg, 'uPointer'),
    uScroll: gl.getUniformLocation(waveProg, 'uScroll'),
    uMode: gl.getUniformLocation(waveProg, 'uMode'),
    uStacked: gl.getUniformLocation(waveProg, 'uStacked'),
    uBleed: gl.getUniformLocation(waveProg, 'uBleed'),
  }

  const stackedQuery = matchMedia('(max-width: 760px), (max-aspect-ratio: 9/10)')
  let width = 1, height = 1, dpr = 1
  let lastT = 0, lastX = 0, lastY = 0, lastScroll = 0

  function draw(t = lastT, x = lastX, y = lastY, scroll = lastScroll) {
    lastT = t; lastX = x; lastY = y; lastScroll = scroll
    const stacked = stackedQuery.matches ? 1 : 0
    const bleed = mode === 0 && !stacked ? 0.21875 : 0.0

    gl.viewport(0, 0, width, height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)

    // Pass 1: Atmospheric haze, volumetric rays, dust, dithering
    gl.disable(gl.BLEND)
    gl.useProgram(stageProg)
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
    gl.enableVertexAttribArray(stageLoc.aPos)
    gl.vertexAttribPointer(stageLoc.aPos, 2, gl.FLOAT, false, 0, 0)
    gl.uniform2f(stageLoc.uResolution, width, height)
    gl.uniform1f(stageLoc.uTime, t)
    gl.uniform2f(stageLoc.uPointer, x, y)
    gl.uniform1f(stageLoc.uScroll, scroll)
    gl.uniform1f(stageLoc.uMode, mode)
    gl.uniform1f(stageLoc.uStacked, stacked)
    gl.uniform1f(stageLoc.uBleed, bleed)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    // Pass 2: Crisp antialiased silk wave filaments (premultiplied screen blend)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.useProgram(waveProg)
    gl.bindBuffer(gl.ARRAY_BUFFER, waveVbo)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, waveIbo)
    gl.enableVertexAttribArray(waveLoc.aPos)
    gl.vertexAttribPointer(waveLoc.aPos, 2, gl.FLOAT, false, 24, 0)
    gl.enableVertexAttribArray(waveLoc.aMeta)
    gl.vertexAttribPointer(waveLoc.aMeta, 4, gl.FLOAT, false, 24, 8)
    gl.uniform2f(waveLoc.uResolution, width, height)
    gl.uniform1f(waveLoc.uDpr, dpr)
    gl.uniform1f(waveLoc.uTime, t)
    gl.uniform2f(waveLoc.uPointer, x, y)
    gl.uniform1f(waveLoc.uScroll, scroll)
    gl.uniform1f(waveLoc.uMode, mode)
    gl.uniform1f(waveLoc.uStacked, stacked)
    gl.uniform1f(waveLoc.uBleed, bleed)
    gl.drawElements(gl.TRIANGLES, geo.indexCount, gl.UNSIGNED_SHORT, 0)
    gl.disableVertexAttribArray(waveLoc.aMeta)
  }

  function syncSize() {
    dpr = Math.min(1.65, devicePixelRatio || 1)
    width = Math.max(1, Math.round(canvas.clientWidth * dpr))
    height = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    draw(lastT, lastX, lastY, lastScroll)
    canvas.closest('.stage-art')?.classList.add('shader-ready')
    canvas.classList.add('ready')
  }

  const resize = new ResizeObserver(syncSize)
  resize.observe(canvas)
  const onLost = e => {
    e.preventDefault()
    canvas.classList.remove('ready')
    canvas.closest('.stage-art')?.classList.remove('shader-ready')
  }
  canvas.addEventListener('webglcontextlost', onLost)
  syncSize()

  return {
    draw,
    destroy() {
      resize.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteBuffer(quadBuf)
      gl.deleteBuffer(waveVbo)
      gl.deleteBuffer(waveIbo)
      gl.deleteProgram(stageProg)
      gl.deleteProgram(waveProg)
      canvas.classList.remove('ready')
      canvas.closest('.stage-art')?.classList.remove('shader-ready')
    },
  }
}
