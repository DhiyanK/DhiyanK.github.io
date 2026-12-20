import * as THREE from './vendor/three.module.js';
import { createSpatialAudio } from './spatial-audio.js';

/**
 * DHIYAN COSMIC CINEMA — 5-Act Real-3D Spaceship & Robo-Cat Portfolio Engine (v2 Smoothness & Render Pass)
 *
 * Continuous C2-smooth CatmullRomCurve3 camera flight across all 5 Cosmic Cyber Acts:
 *   Act I   (0.00–0.20): THE COSMIC HORIZON  — Wide obsidian crystalline deck, nebula canopy, 3D Spaceship Cruiser overhead, 3D Quantum Spire
 *   Act II  (0.20–0.42): THE SPIRAL ASCENT   — Seamless 360° upward 3D spiral around the Quantum Spire, Dyson Star Core & orbiting cyber-drones
 *   Act III (0.42–0.58): THE SINGULARITY VEIL — Gravity-flip camera breach through churning volumetric plasma barrier & rising refractive energy orbs
 *   Act IV  (0.58–0.80): THE ORBITAL SHIPYARD — Glide through 5 colossal 3D circular Stargate ring-arches, monolith pylons, god-rays, drones, holo-cubes & Robo-Cat
 *   Act V   (0.80–1.00): THE SINGULARITY EYE  — Approach & zoom straight through the luminous Singularity Iris revealing Act I inside for an infinite visual loop
 */

const CAT_QUIPS = [
  'Zero-G thrusters nominal — click any 3D monument for pop-ups!',
  'Try "supernova" or "gravity 2.2" inside Terminal >_',
  'Hold pointer anywhere to slow cosmic time (0.18×)!',
  'Click my Holo-Monitor or press ` for the live shell!',
  'Orbital Shipyard cleared · 0 perimeter vulnerabilities',
  'Try "temp ember", "blackhole", or "flip" in Terminal!',
];

const ACTS = [
  {
    code: 'ACT I',
    name: 'The Cosmic Horizon',
    scrollHint: 'SCROLL TO BEGIN',
    popId: 'about',
    popLabel: '✦ About Dhiyan · CUSAT & LPU',
    metric: 'ORBITAL DECK · 24,600 K',
  },
  {
    code: 'ACT II',
    name: 'The Spiral Ascent',
    scrollHint: 'SCROLL',
    popId: 'about',
    popLabel: '✦ Full About & Education Pop-Up',
    metric: 'QUANTUM SPIRE · Δv 420 km/s',
  },
  {
    code: 'ACT III',
    name: 'The Singularity Veil',
    scrollHint: 'SCROLL',
    popId: 'projects',
    popLabel: '⚡ All Selected Projects (5)',
    metric: 'PLASMA BREACH · E = 10⁴⁴ J',
  },
  {
    code: 'ACT IV',
    name: 'The Orbital Shipyard',
    scrollHint: 'SCROLL',
    popId: 'stack',
    popLabel: '◈ Tech Stack & Live Terminal',
    metric: 'STARGATE RING · ZERO-G',
  },
  {
    code: 'ACT V',
    name: 'The Singularity Eye',
    scrollHint: 'RETURN TO HORIZON',
    popId: 'contact',
    popLabel: '◎ Certs Museum · Resume · Contact',
    metric: 'EVENT HORIZON · LOOP ∞',
  },
];

// =========================================================================
// PASS 1: FULL-SCREEN VOLUMETRIC COSMIC NEBULA & ACT III PLASMA VEIL SHADER
// =========================================================================
const SKY_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform vec2 uRes;
  uniform float uTime;
  uniform float uPhase;
  uniform float uVelocity;
  uniform float uGravity;
  uniform float uMass;
  uniform float uTemp;
  uniform float uLightMode;
  uniform vec2 uMouse;
  uniform float uPulse;
  uniform float uSupernova;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(1.9, 7.3);
      a *= 0.5;
    }
    return v;
  }

  vec3 getPrimary(float t) {
    vec3 cyber = vec3(0.64, 1.0, 0.33);   // #A3FF53 Acid-Lime
    vec3 hot   = vec3(0.86, 0.96, 1.0);   // Plasma White-Ice
    vec3 ember = vec3(0.95, 0.45, 0.14);  // Ember Orange
    return t < 0.5 ? mix(cyber, hot, t * 2.0) : mix(hot, ember, (t - 0.5) * 2.0);
  }

  vec3 getSecondary(float t) {
    vec3 cyan = vec3(0.22, 0.74, 0.97);   // #38BDF8 Ice-Cyan
    vec3 viol = vec3(0.55, 0.45, 1.0);    // Cosmic Violet
    vec3 gold = vec3(1.0, 0.72, 0.36);    // Amber Gold
    return t < 0.5 ? mix(cyan, viol, t * 2.0) : mix(viol, gold, (t - 0.5) * 2.0);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
    uv += (uMouse - 0.5) * 0.045;
    float r0 = length(uv);
    float ang = atan(uv.y, uv.x);

    vec3 cPrim = getPrimary(uTemp);
    vec3 cSec  = getSecondary(uTemp);

    float wHorizon  = 1.0 - smoothstep(0.18, 0.34, uPhase);
    float wVeil     = smoothstep(0.42, 0.50, uPhase) * (1.0 - smoothstep(0.56, 0.64, uPhase));
    float wSanctum  = smoothstep(0.56, 0.65, uPhase) * (1.0 - smoothstep(0.82, 0.92, uPhase));
    float wEye      = smoothstep(0.78, 0.90, uPhase);

    vec3 col = mix(vec3(0.006, 0.014, 0.028), vec3(0.008, 0.024, 0.042), wHorizon * smoothstep(-0.3, 0.5, uv.y));
    col = mix(col, vec3(0.004, 0.016, 0.032), wSanctum);

    // Rich volumetric nebula canopy
    vec2 nebUv = uv * (1.22 - wHorizon * 0.22) + vec2(uTime * 0.016, -uPhase * 1.1);
    vec2 q = vec2(fbm(nebUv * 2.0 + uTime * 0.028), fbm(nebUv * 2.0 - uTime * 0.024 + 4.1));
    float neb = fbm(nebUv * 2.2 + q * 2.0);
    float nebGlow = pow(clamp(neb, 0.0, 1.0), 1.92);
    float upperMask = smoothstep(-0.22, 0.48, uv.y);
    col += mix(cSec * 0.72, cPrim * 0.48, q.x) * nebGlow * (0.34 + wHorizon * 0.94 * upperMask + wSanctum * 0.50);

    // Atmospheric horizon glow band in Act I
    float horizGlow = exp(-abs(uv.y + 0.06) * 5.0) * wHorizon;
    col += mix(cSec, cPrim, 0.28) * horizGlow * 0.38;

    // Act III: Churning Volumetric Plasma Veil Breach
    if (wVeil > 0.01) {
      float swirl = ang * 3.0 + r0 * 4.6 * uGravity - uTime * 1.5;
      float turb1 = fbm(vec2(uv.x * 3.6 + sin(swirl) * 0.34, uv.y * 3.6 - uTime * 0.9));
      float turb2 = fbm(uv * 6.8 + vec2(turb1 * 2.1, -uTime * 1.35));
      float foam = smoothstep(0.32, 0.84, turb2);
      float tunnelGlow = exp(-r0 * 1.15) * 0.85 + 0.35;
      vec3 veilCol = mix(cSec * 0.92, vec3(0.94, 0.99, 1.0), foam * 0.68) + cPrim * pow(turb1, 2.5) * 0.62;
      col = mix(col, veilCol * tunnelGlow, wVeil * 0.85);
    }

    // Act IV: Subtle diagonal starlight haze inside Orbital Shipyard
    if (wSanctum > 0.01) {
      float diag = sin((uv.x * 3.2 + uv.y * 1.8) + uTime * 0.2) * 0.5 + 0.5;
      col += cSec * pow(diag, 4.0) * smoothstep(-0.5, 0.6, uv.y) * wSanctum * 0.16;
    }

    // Act V: Singularity backlight aura
    if (wEye > 0.01) {
      float halo = exp(-r0 * 2.1) * wEye;
      col += mix(cSec, cPrim, 0.42) * halo * 0.50;
    }

    // Hyperspace radial velocity streaks on fast scroll
    float warp = clamp(uVelocity * 1.15, 0.0, 1.0);
    if (warp > 0.02) {
      float streaks = pow(noise(vec2(ang * 26.0, r0 * 4.5 - uPhase * 32.0 - uTime * 3.0)), 4.2);
      col += mix(cSec, cPrim, 0.5) * streaks * smoothstep(0.08, 0.65, r0) * warp * 0.78;
    }

    // Supernova burst
    if (uSupernova > 0.01) {
      float activeLocal = 1.0 - uSupernova;
      float shockR = 0.06 + activeLocal * 1.28 * uMass;
      float ring1 = exp(-pow((r0 - shockR) * 14.0, 2.0));
      float ring2 = exp(-pow((r0 - shockR * 0.62) * 18.0, 2.0));
      float flash = exp(-r0 * 3.4) * (1.0 - activeLocal * 0.65);
      col += (mix(cSec, vec3(1.0), 0.55) * (ring1 + ring2 * 0.7) * 2.0 + mix(cPrim, vec3(1.0), 0.7) * flash * 2.1) * uSupernova;
    }

    // Interactive click pulse ring
    if (uPulse > 0.001) {
      float pr = (1.0 - uPulse) * 1.15;
      float pRing = exp(-pow((r0 - pr) * 24.0, 2.0)) * uPulse;
      col += mix(cPrim, vec3(1.0), 0.45) * pRing * 1.05;
    }

    // ACES Filmic tone mapping
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = clamp(col, 0.0, 1.0);

    if (uLightMode > 0.5) {
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 lightCanvas = vec3(0.92, 0.955, 0.985);
      vec3 lightTint = mix(vec3(0.02, 0.45, 0.72), vec3(0.08, 0.48, 0.24), clamp(lum * 1.5, 0.0, 1.0));
      col = mix(lightCanvas, lightTint, clamp(lum * 0.56, 0.0, 0.50));
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

// =========================================================================
// CUSTOM 3D SHADERS: ANTI-ALIASED HORIZON DECK, GOD-RAYS & SINGULARITY EYE
// =========================================================================
const DECK_VERT = /* glsl */ `
  varying vec2 vWorldXZ;
  varying float vDist;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldXZ = wp.xz;
    vDist = length(wp.xz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const DECK_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vWorldXZ;
  varying float vDist;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uLightMode;

  void main() {
    // Anti-aliased cyber-crystalline grid veins with distance Moire suppression
    vec2 coord1 = vWorldXZ * 0.20;
    vec2 fw1 = max(fwidth(coord1), vec2(0.001));
    vec2 g1 = abs(fract(coord1 - 0.5) - 0.5) / fw1;
    float line1 = (1.0 - min(min(g1.x, g1.y), 1.0)) * smoothstep(68.0, 14.0, vDist);

    vec2 coord2 = vWorldXZ * 0.04;
    vec2 fw2 = max(fwidth(coord2), vec2(0.001));
    vec2 g2 = abs(fract(coord2 - 0.5) - 0.5) / fw2;
    float line2 = (1.0 - min(min(g2.x, g2.y), 1.0)) * smoothstep(100.0, 22.0, vDist);

    float fade = exp(-vDist * 0.0155) * smoothstep(115.0, 28.0, vDist);
    float pulseWave = 0.62 + 0.38 * sin(vDist * 0.20 - uTime * 1.25);

    vec3 baseCol = uLightMode > 0.5 ? vec3(0.86, 0.92, 0.96) : vec3(0.014, 0.028, 0.052);
    vec3 gridCol = mix(uColorB, uColorA, line2 * 0.72 + pulseWave * 0.28);
    vec3 col = baseCol + gridCol * (line1 * 0.20 + line2 * 0.52) * pulseWave;

    float coreReflect = exp(-vDist * 0.08);
    col += mix(uColorB, uColorA, 0.5) * coreReflect * 0.45;

    gl_FragColor = vec4(col, fade * (uLightMode > 0.5 ? 0.78 : 0.96));
  }
`;

const GODRAY_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GODRAY_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    float edge = pow(abs(dot(vNormal, vViewDir)), 1.75);
    float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
    gl_FragColor = vec4(uColor, edge * vertFade * uOpacity);
  }
`;

const EYE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const EYE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uAlpha;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;
    float ang = atan(p.y, p.x);

    float pupilR = 0.45;
    float outerR = 0.96;

    // INSIDE THE PUPIL: Live Act I Cosmic Horizon Portal (Spire + Nebula + Spaceship Cruiser!)
    if (r < pupilR) {
      vec2 pv = p / pupilR;
      vec3 sky = mix(vec3(0.015, 0.045, 0.085), mix(uColorB, vec3(0.18, 0.52, 0.78), 0.5), smoothstep(-0.08, 0.85, pv.y));
      vec3 deck = mix(vec3(0.01, 0.02, 0.04), uColorB * 0.24, smoothstep(-0.9, -0.05, pv.y));
      vec3 sceneCol = pv.y > -0.08 ? sky : deck;

      sceneCol += mix(uColorB, uColorA, 0.35) * exp(-abs(pv.y + 0.08) * 14.0) * 0.65;

      // Tiny Quantum Spire silhouette dead-center inside portal
      float spireMask = step(abs(pv.x), mix(0.045, 0.018, clamp((pv.y + 0.1) / 0.35, 0.0, 1.0)))
                      * step(-0.1, pv.y) * step(pv.y, 0.24);
      sceneCol = mix(sceneCol, vec3(0.02, 0.05, 0.09), spireMask);
      sceneCol += uColorA * exp(-length(pv - vec2(0.0, 0.25)) * 18.0) * 1.3;

      // Gliding Spaceship Cruiser silhouette overhead inside portal
      float shipX = sin(uTime * 0.35) * 0.22;
      vec2 sp = pv - vec2(shipX, 0.44);
      float hull = exp(-pow(sp.x * 4.5, 2.0) - pow(sp.y * 24.0, 2.0));
      sceneCol = mix(sceneCol, vec3(0.02, 0.05, 0.08), clamp(hull * 1.4, 0.0, 1.0));
      sceneCol += uColorB * exp(-length(sp - vec2(-0.18, 0.0)) * 22.0) * 0.9;

      float rim = smoothstep(pupilR * 0.78, pupilR, r);
      sceneCol += mix(uColorB, uColorA, 0.5) * rim * 0.85;
      gl_FragColor = vec4(sceneCol, uAlpha);
      return;
    }

    // LUMINOUS RADIAL SINGULARITY IRIS FILAMENTS
    float irisT = (r - pupilR) / (outerR - pupilR);
    float spokes1 = noise(vec2(ang * 26.0 + uTime * 0.4, r * 7.0 - uTime * 0.85));
    float spokes2 = noise(vec2(ang * 54.0 - uTime * 0.25, r * 14.0));
    float filaments = pow(clamp(spokes1 * 0.65 + spokes2 * 0.55, 0.0, 1.0), 1.65);

    float innerBright = exp(-irisT * 5.5);
    float outerFade = smoothstep(1.0, 0.60, irisT);

    vec3 irisCol = mix(uColorB, uColorA, filaments * 0.65 + innerBright * 0.45);
    irisCol = mix(irisCol, vec3(1.0, 0.99, 0.95), innerBright * 0.78 + pow(filaments, 3.0) * 0.45);

    float alpha = clamp((0.35 + filaments * 0.85 + innerBright) * outerFade, 0.0, 1.0) * uAlpha;
    gl_FragColor = vec4(irisCol * (1.1 + innerBright * 0.9), alpha);
  }
`;

function createStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040810);
  const panels = [
    { pos: [0, 7, 3], rot: [Math.PI / 2, 0, 0], scale: [12, 5, 1], color: 0xe2f8ff },
    { pos: [-7, 2, 2], rot: [0, Math.PI / 2.4, 0], scale: [7, 6, 1], color: 0xa3ff53 },
    { pos: [7, -1, 2], rot: [0, -Math.PI / 2.4, 0], scale: [7, 5, 1], color: 0x38bdf8 },
    { pos: [0, -6, 4], rot: [-Math.PI / 2.2, 0, 0], scale: [10, 4, 1], color: 0x0c2233 },
  ];
  const geo = new THREE.PlaneGeometry(1, 1);
  for (const p of panels) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide }));
    m.position.set(...p.pos);
    m.rotation.set(...p.rot);
    m.scale.set(...p.scale);
    envScene.add(m);
  }
  const rt = pmrem.fromScene(envScene, 0.04);
  geo.dispose();
  envScene.traverse(o => { if (o.material) o.material.dispose(); });
  pmrem.dispose();
  return rt;
}

function createHoloMonitorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  function draw(t, lightMode) {
    ctx.fillStyle = lightMode ? '#0b1620' : '#030810';
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.045)';
    for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 512, 2);

    ctx.fillStyle = '#0c1824';
    ctx.fillRect(0, 0, 512, 30);
    ctx.fillStyle = '#a3ff53';
    ctx.fillRect(0, 30, 512, 2);
    ['#ff5f56', '#ffbd2e', '#a3ff53'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(18 + i * 16, 15, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 12px monospace';
    ctx.fillText('root@dhiyan-ship:~  [CLICK FOR SHELL]', 72, 19);

    const lines = [
      ['#a3ff53', '$ whoami'],
      ['#f1f5f9', 'dhiyan // security eng · MSc Data Science @ CUSAT'],
      ['#38bdf8', '$ ./launch --act-cinema'],
      ['#a3ff53', '[OK] Scroll: Horizon -> Spire -> Shipyard -> Eye'],
      ['#94a3b8', '[OK] Read Act cards or click landmarks for Pop-Ups'],
      ['#38bdf8', '$ cybercat --escort zero-g'],
      ['#a3ff53', '[ONLINE] Hold pointer to slow time (0.18x)'],
    ];
    ctx.font = '500 13px monospace';
    lines.forEach(([col, txt], i) => {
      ctx.fillStyle = col;
      ctx.fillText(txt, 18, 60 + i * 24);
    });

    if (Math.floor(t * 2.2) % 2 === 0) {
      ctx.fillStyle = '#a3ff53';
      ctx.fillRect(18, 224, 10, 14);
    }

    for (let i = 0; i < 6; i++) {
      const h = 16 + Math.sin(t * 3 + i * 0.9) * 12 + 12;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(163,255,83,0.78)' : 'rgba(56,189,248,0.78)';
      ctx.fillRect(424 + i * 12, 232 - h, 7, h);
    }
    tex.needsUpdate = true;
  }

  return { tex, draw };
}

function createZTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#a3ff53';
  ctx.font = '700 42px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('z', 32, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Build Continuous C2-Smooth 5-Act Camera & LookAt Splines (20 Exact Segments: 4 + 5 + 3 + 4 + 4)
// Guaranteed 1:1 sync with Act boundaries: Act I [0.00–0.20], Act II [0.20–0.45], Act III [0.45–0.60], Act IV [0.60–0.80], Act V [0.80–1.00]
function buildFlightSplines() {
  const camPts = [];
  const lookPts = [];

  // ACT I (Segments 0..4 -> u = 0.00..0.20): Wide Cosmic Horizon -> Approach Quantum Spire
  camPts.push(new THREE.Vector3(0.0, 4.4, 42.0));   lookPts.push(new THREE.Vector3(0, 10.2, 0));
  camPts.push(new THREE.Vector3(0.8, 4.5, 36.0));   lookPts.push(new THREE.Vector3(0, 10.3, 0));
  camPts.push(new THREE.Vector3(1.9, 4.8, 30.0));   lookPts.push(new THREE.Vector3(0, 10.5, 0));
  camPts.push(new THREE.Vector3(3.2, 5.2, 24.0));   lookPts.push(new THREE.Vector3(0, 10.7, 0));
  camPts.push(new THREE.Vector3(4.5, 5.8, 18.0));   lookPts.push(new THREE.Vector3(0, 11.2, 0));

  // ACT II (Segments 4..9 -> u = 0.20..0.45): Smooth 360° Helical Ascent around Quantum Spire!
  const spiralSteps = 5;
  for (let i = 1; i <= spiralSteps; i++) {
    const t = i / spiralSteps;
    const ang = 0.24 + t * Math.PI * 2.05;
    const rad = lerp(17.6, 9.6, smoothstep(0, 0.72, t)) + smoothstep(0.76, 1.0, t) * 2.2;
    const y = lerp(6.8, 27.4, t);
    camPts.push(new THREE.Vector3(Math.sin(ang) * rad, y, Math.cos(ang) * rad));

    const pitchUp = smoothstep(0.68, 1.0, t);
    lookPts.push(new THREE.Vector3(0, lerp(lerp(12.2, 20.6, t), 48, pitchUp), lerp(0, -14, pitchUp)));
  }

  // ACT III (Segments 9..12 -> u = 0.45..0.60): Gravity-Flip Plunge Up & Forward through Plasma Veil
  camPts.push(new THREE.Vector3(3.8, 40.0, -5.0));  lookPts.push(new THREE.Vector3(0, 58.0, -34.0));
  camPts.push(new THREE.Vector3(1.2, 54.0, -21.0)); lookPts.push(new THREE.Vector3(0, 63.2, -56.0));
  camPts.push(new THREE.Vector3(0.0, 64.0, -36.0)); lookPts.push(new THREE.Vector3(0, 64.0, -78.0));

  // ACT IV (Segments 12..16 -> u = 0.60..0.80): Sweeping Glide through the 5 Colossal Stargate Ring-Arches
  camPts.push(new THREE.Vector3(3.4, 65.1, -62.0));  lookPts.push(new THREE.Vector3(1.2, 64.4, -102.0));
  camPts.push(new THREE.Vector3(-2.8, 63.1, -90.0)); lookPts.push(new THREE.Vector3(-0.8, 63.8, -130.0));
  camPts.push(new THREE.Vector3(2.8, 64.7, -118.0)); lookPts.push(new THREE.Vector3(0.5, 64.1, -158.0));
  camPts.push(new THREE.Vector3(0.0, 64.0, -144.0)); lookPts.push(new THREE.Vector3(0.0, 64.0, -182.0));

  // ACT V (Segments 16..20 -> u = 0.80..1.00): Center-Locked Zoom Straight Into Singularity Eye Pupil!
  camPts.push(new THREE.Vector3(0.0, 64.0, -153.5)); lookPts.push(new THREE.Vector3(0.0, 64.0, -190.0));
  camPts.push(new THREE.Vector3(0.0, 64.0, -162.8)); lookPts.push(new THREE.Vector3(0.0, 64.0, -195.0));
  camPts.push(new THREE.Vector3(0.0, 64.0, -171.6)); lookPts.push(new THREE.Vector3(0.0, 64.0, -200.0));
  camPts.push(new THREE.Vector3(0.0, 64.0, -179.5)); lookPts.push(new THREE.Vector3(0.0, 64.0, -206.0));

  return {
    camCurve: new THREE.CatmullRomCurve3(camPts, false, 'centripetal', 0.5),
    lookCurve: new THREE.CatmullRomCurve3(lookPts, false, 'centripetal', 0.5),
  };
}

function initCyberWorld() {
  const canvas = document.getElementById('cyber-world');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return;
  }

  renderer.autoClear = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const spatialAudio = createSpatialAudio();
  const { camCurve, lookCurve } = buildFlightSplines();

  // --- PASS 1: VOLUMETRIC COSMIC SKY & PLASMA VEIL ---
  const bgScene = new THREE.Scene();
  const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const skyUniforms = {
    uRes: { value: new THREE.Vector2(innerWidth, innerHeight) },
    uTime: { value: 0 },
    uPhase: { value: 0 },
    uVelocity: { value: 0 },
    uGravity: { value: 1.0 },
    uMass: { value: 1.0 },
    uTemp: { value: 0.16 },
    uLightMode: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uPulse: { value: 0 },
    uSupernova: { value: 0 },
  };
  bgScene.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        uniforms: skyUniforms,
        depthWrite: false,
        depthTest: false,
      })
    )
  );

  // --- PASS 2: TRUE 3D UNIFIED 5-ACT SPACE SCENE ---
  const scene = new THREE.Scene();
  const fogDarkHorizon = new THREE.Color(0x030c18);
  const fogDarkSanctum = new THREE.Color(0x02121f);
  const fogLight = new THREE.Color(0xe4eff6);
  const sceneFog = new THREE.FogExp2(0x030c18, 0.0056);
  scene.fog = sceneFog;

  const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.15, 340);
  camera.position.set(0, 4.4, 42);

  const envRT = createStudioEnv(renderer);
  scene.environment = envRT.texture;

  const hemi = new THREE.HemisphereLight(0xcfefff, 0x06101a, 1.3);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
  keyLight.position.set(-14, 24, 18);
  scene.add(keyLight);
  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 2.5);
  cyanRim.position.set(18, 12, -16);
  scene.add(cyanRim);
  const limeRim = new THREE.DirectionalLight(0xa3ff53, 1.35);
  limeRim.position.set(-16, 8, -24);
  scene.add(limeRim);

  // Shared PBR Materials
  const armorMat = new THREE.MeshPhysicalMaterial({ color: 0x131f2e, metalness: 0.9, roughness: 0.24, clearcoat: 0.9, clearcoatRoughness: 0.15 });
  const darkHullMat = new THREE.MeshPhysicalMaterial({ color: 0x0a1320, metalness: 0.86, roughness: 0.30, clearcoat: 0.65 });
  const chromeMat = new THREE.MeshPhysicalMaterial({ color: 0xcbe4f5, metalness: 0.96, roughness: 0.12, clearcoat: 1.0 });
  const limeMat = new THREE.MeshStandardMaterial({ color: 0xa3ff53, emissive: 0xa3ff53, emissiveIntensity: 1.85, roughness: 0.2 });
  const cyanMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.75, roughness: 0.2 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x0d1622, metalness: 0.35, roughness: 0.85 });

  const clickable = [];
  function markClickable(obj, kind) {
    obj.traverse(ch => {
      if (ch.isMesh) {
        ch.userData.kind = kind;
        clickable.push(ch);
      }
    });
  }

  // =========================================================================
  // GLOBAL 3D STARFIELD & COSMIC DUST (Spans all 5 Acts cleanly)
  // =========================================================================
  const starCount = innerWidth < 769 ? 900 : 2200;
  const starPos = new Float32Array(starCount * 3);
  const starCols = new Float32Array(starCount * 3);
  const cLime = new THREE.Color(0xa3ff53);
  const cCyan = new THREE.Color(0x38bdf8);
  const cWhite = new THREE.Color(0xf0f9ff);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 175;
    starPos[i * 3 + 1] = -6 + Math.random() * 130;
    starPos[i * 3 + 2] = 65 - Math.random() * 290;
    const pick = Math.random();
    const c = pick < 0.25 ? cLime : pick < 0.65 ? cCyan : cWhite;
    starCols[i * 3] = c.r;
    starCols[i * 3 + 1] = c.g;
    starCols[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCols, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.42,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // =========================================================================
  // ACT I & II: OBSIDIAN CRYSTALLINE HORIZON DECK + 3D QUANTUM SPIRE + CRUISER
  // =========================================================================
  const deckUniforms = {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(0xa3ff53) },
    uColorB: { value: new THREE.Color(0x38bdf8) },
    uLightMode: { value: 0 },
  };
  const horizonDeck = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.ShaderMaterial({
      vertexShader: DECK_VERT,
      fragmentShader: DECK_FRAG,
      uniforms: deckUniforms,
      transparent: true,
      depthWrite: true,
    })
  );
  horizonDeck.rotation.x = -Math.PI / 2;
  horizonDeck.position.y = -0.02;
  scene.add(horizonDeck);

  // --- CENTRAL 3D OBSIDIAN QUANTUM SPIRE & DYSON STAR CORE ---
  const spireGroup = new THREE.Group();
  scene.add(spireGroup);

  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockConfigs = [
    [0, 0.5, 0, 5.2, 1.4, 5.2],
    [-4.2, 0.4, 2.2, 2.4, 1.3, 2.1],
    [4.4, 0.35, 1.8, 2.8, 1.1, 2.4],
    [-2.5, 0.6, -4.0, 2.6, 1.5, 2.2],
    [3.1, 0.5, -3.5, 2.2, 1.2, 2.5],
    [-6.2, 0.2, -1.2, 1.8, 0.8, 1.7],
    [6.5, 0.25, -0.5, 1.9, 0.9, 1.6],
    [0.8, 0.4, 5.1, 2.1, 0.9, 1.9],
  ];
  for (const [rx, ry, rz, sx, sy, sz] of rockConfigs) {
    const r = new THREE.Mesh(rockGeo, rockMat);
    r.position.set(rx, ry, rz);
    r.scale.set(sx, sy, sz);
    r.rotation.set(rx * 0.2, rz * 0.3, ry * 0.5);
    spireGroup.add(r);
  }

  const spireShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 2.45, 16.5, 8), armorMat);
  spireShaft.position.y = 9.0;
  spireGroup.add(spireShaft);

  for (let f = 0; f < 4; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 15.8, 1.45), darkHullMat);
    const ang = (f / 4) * Math.PI * 2 + Math.PI / 4;
    fin.position.set(Math.cos(ang) * 1.9, 8.6, Math.sin(ang) * 1.9);
    fin.rotation.y = -ang;
    spireGroup.add(fin);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 14.2, 0.08), f % 2 === 0 ? cyanMat : limeMat);
    strip.position.set(Math.cos(ang) * 2.58, 8.8, Math.sin(ang) * 2.58);
    spireGroup.add(strip);
  }

  const spireCollars = [];
  for (let c = 0; c < 6; c++) {
    const y = 3.2 + c * 2.45;
    const rad = lerp(2.38, 1.38, c / 5);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.065, 10, 48),
      c % 2 === 0 ? cyanMat : limeMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    spireGroup.add(ring);
    spireCollars.push(ring);
  }

  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 1.65, 0.85, 8), armorMat);
  crownBase.position.y = 17.5;
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.09, 10, 48), limeMat);
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.y = 17.95;
  spireGroup.add(crownBase, crownRing);

  const starCoreGroup = new THREE.Group();
  starCoreGroup.position.y = 20.2;
  spireGroup.add(starCoreGroup);

  const starCoreMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 28, 24),
    new THREE.MeshStandardMaterial({ color: 0xeaffd0, emissive: 0xa3ff53, emissiveIntensity: 3.0, roughness: 0.1 })
  );
  const starHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.75, 24, 20),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  const starCoreLight = new THREE.PointLight(0xa3ff53, 18, 46);
  starCoreGroup.add(starCoreMesh, starHalo, starCoreLight);

  const gyroRings = [];
  for (let g = 0; g < 3; g++) {
    const gm = new THREE.Mesh(
      new THREE.TorusGeometry(2.15 + g * 0.55, 0.055, 10, 64),
      g === 1 ? limeMat : cyanMat
    );
    gm.rotation.set(g * 0.9, g * 1.1, 0);
    starCoreGroup.add(gm);
    gyroRings.push(gm);
  }

  const beaconMat = new THREE.ShaderMaterial({
    vertexShader: GODRAY_VERT,
    fragmentShader: GODRAY_FRAG,
    uniforms: { uColor: { value: new THREE.Color(0x38bdf8) }, uOpacity: { value: 0.24 } },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beaconPivot = new THREE.Group();
  beaconPivot.position.y = 20.2;
  const beamGeo = new THREE.CylinderGeometry(0.45, 5.2, 34, 24, 1, true);
  const beam1 = new THREE.Mesh(beamGeo, beaconMat);
  beam1.rotation.z = Math.PI / 2;
  beam1.position.x = 17;
  const beam2 = new THREE.Mesh(beamGeo, beaconMat);
  beam2.rotation.z = -Math.PI / 2;
  beam2.position.x = -17;
  beaconPivot.add(beam1, beam2);
  spireGroup.add(beaconPivot);
  markClickable(spireGroup, 'spire');

  // 16 Orbiting Cyber-Recon Drones circling the Spire
  const spireDrones = [];
  const droneGeo = new THREE.ConeGeometry(0.14, 0.58, 4);
  droneGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Mesh(droneGeo, i % 2 === 0 ? cyanMat : limeMat);
    scene.add(d);
    spireDrones.push({
      mesh: d,
      radius: 4.5 + (i % 4) * 1.9,
      yBase: 11.5 + (i % 5) * 2.8,
      speed: (i % 2 === 0 ? 1 : -1) * (0.55 + (i % 3) * 0.22),
      offset: (i / 16) * Math.PI * 2,
    });
  }

  // --- COLOSSAL 3D SPACESHIP CRUISER GLIDING OVERHEAD IN ACT I ---
  const cruiserGroup = new THREE.Group();
  cruiserGroup.position.set(-14, 25.2, -20);
  scene.add(cruiserGroup);

  const hullCore = new THREE.Mesh(new THREE.ConeGeometry(2.6, 20.5, 4), darkHullMat);
  hullCore.rotation.z = -Math.PI / 2;
  hullCore.scale.set(0.55, 1.0, 1.38);
  cruiserGroup.add(hullCore);

  const dorsalSpine = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.22, 0.45), chromeMat);
  dorsalSpine.position.set(-1.0, 1.12, 0);
  cruiserGroup.add(dorsalSpine);

  const wings = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 12.8), armorMat);
  wings.position.set(-2.5, -0.15, 0);
  cruiserGroup.add(wings);

  const tipL = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 0.22), cyanMat);
  tipL.position.set(-2.6, -0.15, 6.4);
  const tipR = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 0.22), cyanMat);
  tipR.position.set(-2.6, -0.15, -6.4);
  const strobeMat = new THREE.MeshBasicMaterial({ color: 0xa3ff53 });
  const strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), strobeMat);
  strobeL.position.set(0.6, -0.1, 6.45);
  const strobeR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), strobeMat);
  strobeR.position.set(0.6, -0.1, -6.45);
  cruiserGroup.add(tipL, tipR, strobeL, strobeR);

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.15, 2.4), armorMat);
  bridge.position.set(-1.5, 1.15, 0);
  const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 2.46), limeMat);
  bridgeWin.position.set(-0.6, 1.25, 0);
  cruiserGroup.add(bridge, bridgeWin);

  const plumeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false });
  const engOffsets = [[-9.8, 0.35, 1.8], [-9.8, 0.35, -1.8], [-9.2, -0.35, 3.6], [-9.2, -0.35, -3.6]];
  for (const [ex, ey, ez] of engOffsets) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 2.2, 10), chromeMat);
    pod.rotation.z = Math.PI / 2;
    pod.position.set(ex + 1.0, ey, ez);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), cyanMat);
    glow.position.set(ex - 0.1, ey, ez);
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.48, 5.5, 10, 1, true), plumeMat);
    plume.rotation.z = Math.PI / 2;
    plume.position.set(ex - 2.9, ey, ez);
    cruiserGroup.add(pod, glow, plume);
  }
  markClickable(cruiserGroup, 'cruiser');

  // =========================================================================
  // ACT III: 3D WARP BREACH VEIL TUNNEL & 260 RISING QUANTUM ENERGY ORBS
  // =========================================================================
  const veilGroup = new THREE.Group();
  scene.add(veilGroup);
  const veilRings = [];
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x38bdf8 : 0xa3ff53,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(6.8 + (i % 3) * 1.4, 0.08, 10, 64), mat);
    ring.position.set(lerp(3.5, 0, t), lerp(31, 60, t), lerp(1, -26, t));
    ring.rotation.x = Math.PI * 0.28;
    veilGroup.add(ring);
    veilRings.push({ mesh: ring, mat });
  }

  const orbCount = innerWidth < 769 ? 110 : 240;
  const orbGeo = new THREE.IcosahedronGeometry(0.22, 1);
  const orbMat = new THREE.MeshBasicMaterial({
    color: 0x9ee7ff,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const orbInst = new THREE.InstancedMesh(orbGeo, orbMat, orbCount);
  const orbData = [];
  for (let i = 0; i < orbCount; i++) {
    orbData.push({
      x: (Math.random() - 0.5) * 28,
      y: 26 + Math.random() * 44,
      z: 10 - Math.random() * 48,
      s: 0.4 + Math.random() * 1.5,
      sp: 2.2 + Math.random() * 4.2,
      ph: Math.random() * Math.PI * 2,
    });
  }
  scene.add(orbInst);

  // =========================================================================
  // ACT IV: ORBITAL SHIPYARD SANCTUM (5 Colossal Circular Stargate Ring-Arches)
  // =========================================================================
  const sanctumGroup = new THREE.Group();
  sanctumGroup.position.set(0, 64, 0);
  scene.add(sanctumGroup);

  const stargateRings = [];
  const gateZPositions = [-54, -76, -98, -120, -142];
  gateZPositions.forEach((gz, idx) => {
    const g = new THREE.Group();
    g.position.set((idx % 2 === 0 ? 1 : -1) * 1.6, (idx % 3 - 1) * 1.0, gz);
    const rad = 14.5 + (idx % 2) * 2.4;

    const mainArc = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 1.35, 12, 64, Math.PI * 1.72),
      darkHullMat
    );
    mainArc.rotation.z = idx * 1.15 - 0.4;
    g.add(mainArc);

    const innerGlow = new THREE.Mesh(
      new THREE.TorusGeometry(rad - 1.55, 0.14, 10, 64, Math.PI * 1.65),
      idx % 2 === 0 ? cyanMat : limeMat
    );
    innerGlow.rotation.z = mainArc.rotation.z;
    g.add(innerGlow);

    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 1.65 + mainArc.rotation.z;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.8, 2.2), armorMat);
      fin.position.set(Math.cos(a) * (rad + 1.2), Math.sin(a) * (rad + 1.2), 0);
      fin.rotation.z = a;
      g.add(fin);
    }

    const pLeft = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 34, 6), armorMat);
    pLeft.position.set(-rad * 0.92, -4, 3.2);
    const pRight = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.7, 38, 6), armorMat);
    pRight.position.set(rad * 0.88, -2, -2.5);
    const capL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 2.6), cyanMat);
    capL.position.set(-rad * 0.92, 13.1, 3.2);
    const capR = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 2.8), limeMat);
    capR.position.set(rad * 0.88, 17.1, -2.5);
    g.add(pLeft, pRight, capL, capR);

    sanctumGroup.add(g);
    stargateRings.push({ group: g, mainArc, innerGlow, speed: (idx % 2 === 0 ? 1 : -1) * 0.045 });
  });
  markClickable(sanctumGroup, 'stargate');

  // 6 Diagonal Volumetric Starlight God-Rays slicing through the Orbital Shipyard
  const rayMatCyan = new THREE.ShaderMaterial({
    vertexShader: GODRAY_VERT,
    fragmentShader: GODRAY_FRAG,
    uniforms: { uColor: { value: new THREE.Color(0x38bdf8) }, uOpacity: { value: 0.13 } },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rayMatLime = new THREE.ShaderMaterial({
    vertexShader: GODRAY_VERT,
    fragmentShader: GODRAY_FRAG,
    uniforms: { uColor: { value: new THREE.Color(0xa3ff53) }, uOpacity: { value: 0.085 } },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const godRayGeo = new THREE.CylinderGeometry(1.2, 6.2, 54, 18, 1, true);
  for (let r = 0; r < 6; r++) {
    const ray = new THREE.Mesh(godRayGeo, r % 2 === 0 ? rayMatCyan : rayMatLime);
    ray.position.set(-14 + r * 6.2, 8, -52 - r * 16);
    ray.rotation.z = -0.34;
    ray.renderOrder = 1;
    sanctumGroup.add(ray);
  }

  // 48 Instanced 3D Starfighter / Cyber-Drones banking through the Stargate Rings
  const squadCount = innerWidth < 769 ? 24 : 48;
  const squadGeo = new THREE.ConeGeometry(0.18, 0.92, 4);
  squadGeo.rotateX(Math.PI / 2);
  const squadMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 1.4, roughness: 0.25 });
  const squadInst = new THREE.InstancedMesh(squadGeo, squadMat, squadCount);
  const squadData = [];
  for (let i = 0; i < squadCount; i++) {
    squadData.push({
      band: i % 3,
      angleOff: (i / squadCount) * Math.PI * 2,
      rad: 4.5 + (i % 5) * 1.8,
      zOff: -48 - (i * 2.1),
      yOff: ((i % 7) - 3) * 1.4,
    });
  }
  sanctumGroup.add(squadInst);

  // 8 Floating 3D Holographic Data-Cubes & Plasma Satellites
  const holoCubes = [];
  const cubeFrameGeo = new THREE.OctahedronGeometry(1.15, 0);
  const cubeCoreGeo = new THREE.OctahedronGeometry(0.45, 0);
  const cubeWireMatA = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.58 });
  const cubeWireMatB = new THREE.MeshBasicMaterial({ color: 0xa3ff53, wireframe: true, transparent: true, opacity: 0.58 });
  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    const wire = new THREE.Mesh(cubeFrameGeo, i % 2 === 0 ? cubeWireMatA : cubeWireMatB);
    const core = new THREE.Mesh(cubeCoreGeo, i % 2 === 0 ? limeMat : cyanMat);
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.025, 8, 36), i % 2 === 0 ? cyanMat : limeMat);
    orbit.rotation.x = Math.PI / 2;
    cg.add(wire, core, orbit);
    const bx = (i % 2 === 0 ? -1 : 1) * (5.2 + (i % 3) * 2.4);
    const by = ((i % 4) - 1.5) * 3.1;
    const bz = -48 - i * 12.5;
    cg.position.set(bx, by, bz);
    sanctumGroup.add(cg);
    holoCubes.push({ group: cg, bx, by, bz, phase: i * 1.1 });
  }

  // =========================================================================
  // ACT V: COLOSSAL 3D SINGULARITY EYE PORTAL (INFINITE SEAMLESS LOOP)
  // =========================================================================
  const singularityGroup = new THREE.Group();
  singularityGroup.position.set(0, 64, -182);
  scene.add(singularityGroup);

  const eyeUniforms = {
    uTime: { value: 0 },
    uAlpha: { value: 0 },
    uColorA: { value: new THREE.Color(0xa3ff53) },
    uColorB: { value: new THREE.Color(0x38bdf8) },
  };
  const eyeDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.ShaderMaterial({
      vertexShader: EYE_VERT,
      fragmentShader: EYE_FRAG,
      uniforms: eyeUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    })
  );
  eyeDisc.position.z = 0.35; // Prevents Z-fighting with containment ring
  eyeDisc.renderOrder = 2;
  singularityGroup.add(eyeDisc);

  const eyeRing1 = new THREE.Mesh(new THREE.TorusGeometry(18.5, 0.38, 12, 96), armorMat);
  const eyeRing2 = new THREE.Mesh(new THREE.TorusGeometry(19.6, 0.14, 10, 96), cyanMat);
  const eyeRing3 = new THREE.Mesh(new THREE.TorusGeometry(16.2, 0.12, 10, 96), limeMat);
  singularityGroup.add(eyeRing1, eyeRing2, eyeRing3);
  markClickable(singularityGroup, 'singularity');

  // =========================================================================
  // SIGNATURE 3D ROBO CYBER-CAT + FLOATING HOLO-TERMINAL MONITOR (Camera-Local Zero-Lag!)
  // =========================================================================
  const companionGroup = new THREE.Group();
  companionGroup.renderOrder = 5;
  scene.add(companionGroup);

  const monitorGroup = new THREE.Group();
  const mFrame = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.12, 0.06), armorMat);
  const mGlowTop = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.025, 0.065), cyanMat);
  mGlowTop.position.y = 0.57;
  const mGlowBot = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.025, 0.065), limeMat);
  mGlowBot.position.y = -0.57;
  const monitorTex = createHoloMonitorTexture();
  const mScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.02), new THREE.MeshBasicMaterial({ map: monitorTex.tex, fog: false }));
  mScreen.position.z = 0.036;
  const mHoloBase = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 10, 48), cyanMat);
  mHoloBase.rotation.x = Math.PI / 2;
  mHoloBase.position.y = -0.76;
  monitorGroup.add(mFrame, mGlowTop, mGlowBot, mScreen, mHoloBase);
  companionGroup.add(monitorGroup);
  markClickable(monitorGroup, 'monitor');

  const catRoot = new THREE.Group();
  catRoot.renderOrder = 5;
  scene.add(catRoot);
  const catBodyGroup = new THREE.Group();
  catRoot.add(catBodyGroup);

  const hoverPad = new THREE.Group();
  hoverPad.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.055, 24), armorMat));
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.02, 10, 48), cyanMat);
  padRing.rotation.x = Math.PI / 2;
  hoverPad.add(padRing);
  hoverPad.position.y = -0.05;
  catRoot.add(hoverPad);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.27, 22, 18), armorMat);
  torso.scale.set(1.24, 0.78, 0.94);
  torso.position.set(0, 0.25, 0);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.035, 0.06), chromeMat);
  spine.position.set(0.02, 0.44, 0);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.022, 10, 28), cyanMat);
  collar.position.set(-0.22, 0.32, 0);
  collar.rotation.set(0.28, Math.PI / 2, 0);

  const headGroup = new THREE.Group();
  headGroup.position.set(-0.29, 0.38, 0);
  catBodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 20, 18), armorMat);
  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.204, 0.204, 0.085, 20, 1, true, -Math.PI * 0.32, Math.PI * 0.64),
    limeMat
  );
  visor.rotation.y = -Math.PI / 2;
  visor.position.set(-0.01, 0.018, 0);

  const earGeo = new THREE.ConeGeometry(0.066, 0.16, 5);
  const earTipGeo = new THREE.ConeGeometry(0.028, 0.06, 5);
  const earL = new THREE.Mesh(earGeo, armorMat);
  earL.position.set(-0.02, 0.20, -0.105);
  earL.rotation.set(-0.22, 0, 0.12);
  const earTipL = new THREE.Mesh(earTipGeo, cyanMat);
  earTipL.position.y = 0.06;
  earL.add(earTipL);
  const earR = new THREE.Mesh(earGeo, armorMat);
  earR.position.set(-0.02, 0.20, 0.105);
  earR.rotation.set(0.22, 0, 0.12);
  const earTipR = new THREE.Mesh(earTipGeo, cyanMat);
  earTipR.position.y = 0.06;
  earR.add(earTipR);
  headGroup.add(head, visor, earL, earR);

  const legGeo = new THREE.CylinderGeometry(0.04, 0.032, 0.2, 10);
  const legs = [
    [-0.16, 0.10, -0.12], [-0.16, 0.10, 0.12],
    [0.16, 0.10, -0.12],  [0.16, 0.10, 0.12],
  ].map((pos, idx) => {
    const leg = new THREE.Mesh(legGeo, chromeMat);
    leg.position.set(...pos);
    leg.userData.phase = idx * Math.PI * 0.5;
    catBodyGroup.add(leg);
    return leg;
  });

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0.30, 0.27, 0);
  const tailShaft = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 10, 20, Math.PI * 0.85), armorMat);
  tailShaft.rotation.z = 0.4;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), limeMat);
  tailTip.position.set(0.07, 0.18, 0);
  tailGroup.add(tailShaft, tailTip);
  catBodyGroup.add(torso, spine, collar, tailGroup);
  markClickable(catRoot, 'cat');

  const zTex = createZTexture();
  const zSprites = [];
  for (let i = 0; i < 3; i++) {
    const sm = new THREE.SpriteMaterial({ map: zTex, transparent: true, opacity: 0 });
    const sp = new THREE.Sprite(sm);
    sp.scale.set(0.16, 0.16, 1);
    catRoot.add(sp);
    zSprites.push({ sp, sm, off: i / 3 });
  }

  // =========================================================================
  // HUD, READABLE ACT STORY CARDS, POP-UPS, AUDIO & LAB BINDINGS
  // =========================================================================
  const tooltipEl = document.getElementById('world-tooltip');
  const bubbleEl = document.getElementById('cat-bubble');
  const slowmoRing = document.getElementById('slowmo-ring');
  const warpFlashEl = document.getElementById('warp-flash');
  const heroOverlay = document.getElementById('cinema-hero');
  const actCodeEl = document.getElementById('hud-act-code');
  const actNameEl = document.getElementById('hud-act-name');
  const actBars = [...document.querySelectorAll('[data-act-jump]')];
  const scrollHintEl = document.getElementById('hud-scroll-hint');
  const actPopBtn = document.getElementById('act-popup-trigger');
  const actPopLabel = document.getElementById('act-popup-label');
  const slowBtn = document.getElementById('hud-slow-btn');
  const audioBtn = document.getElementById('audio-toggle');
  const pureBtn = document.getElementById('pure-cinema-toggle');
  const metricEl = document.getElementById('hud-metric');
  const storyCards = [...document.querySelectorAll('.act-story-card')];

  const gravSlider = document.getElementById('ctrl-gravity');
  const massSlider = document.getElementById('ctrl-mass');
  const tempSlider = document.getElementById('ctrl-temp');
  const valGrav = document.getElementById('lbl-gravity');
  const valMass = document.getElementById('lbl-mass');
  const valTemp = document.getElementById('lbl-temp');
  const labToggle = document.getElementById('cosmic-lab-toggle');
  const labPanel = document.getElementById('cosmic-lab-panel');

  if (labToggle && labPanel) {
    labToggle.addEventListener('click', () => {
      const open = labPanel.classList.toggle('is-open');
      labToggle.setAttribute('aria-expanded', String(open));
    });
  }

  if (pureBtn) {
    pureBtn.addEventListener('click', () => {
      const pure = document.body.classList.toggle('pure-cinema-mode');
      pureBtn.classList.toggle('is-active', pure);
      pureBtn.setAttribute('aria-pressed', String(pure));
      pureBtn.textContent = pure ? '◉ CARDS OFF' : '◉ PURE VIEW';
    });
  }

  // Portfolio Pop-Up Modal Controller + Scroll Lock
  const popModals = [...document.querySelectorAll('.holo-popup-modal')];
  function hasOpenModal() {
    const termOpen = document.getElementById('terminal-modal')?.classList.contains('is-open');
    return Boolean(termOpen || popModals.some(m => m.classList.contains('is-open')));
  }
  function syncModalLock() {
    document.body.classList.toggle('modal-open', hasOpenModal());
  }
  function closeAllPopups() {
    popModals.forEach(m => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    syncModalLock();
  }
  function openPopup(id) {
    closeAllPopups();
    const target = document.getElementById(`popup-${id}`);
    if (!target) return;
    target.classList.add('is-open');
    target.setAttribute('aria-hidden', 'false');
    syncModalLock();
    spatialAudio.triggerPulse('chime');
  }

  document.querySelectorAll('[data-open-popup]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      openPopup(btn.dataset.openPopup);
    });
  });
  document.querySelectorAll('[data-close-popup]').forEach(btn => {
    btn.addEventListener('click', closeAllPopups);
  });
  popModals.forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) closeAllPopups(); });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllPopups();
  });
  document.addEventListener('open-terminal-modal', () => {
    closeAllPopups();
    window.setTimeout(syncModalLock, 30);
  });
  const termModal = document.getElementById('terminal-modal');
  if (termModal) {
    new MutationObserver(syncModalLock).observe(termModal, { attributes: true, attributeFilter: ['class'] });
  }

  if (actPopBtn) {
    actPopBtn.addEventListener('click', () => {
      const popId = actPopBtn.dataset.currentPopup || 'about';
      openPopup(popId);
    });
  }

  // Act Jump Bars + Keyboard 1–5 Quick Warp
  actBars.forEach(btn => {
    btn.addEventListener('click', () => {
      const frac = parseFloat(btn.dataset.actJump || '0');
      const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      window.scrollTo({ top: maxS * frac, behavior: 'smooth' });
    });
  });

  document.addEventListener('keydown', e => {
    if (hasOpenModal() || e.target?.closest?.('input, textarea')) return;
    if (e.key >= '1' && e.key <= '5') {
      const targetBtn = actBars[Number(e.key) - 1];
      if (targetBtn) targetBtn.click();
    }
  });

  // Spatial Audio Toggle
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      const on = spatialAudio.toggle();
      audioBtn.textContent = on ? '🔊 SOUND ON' : '🔇 SOUND OFF';
      audioBtn.classList.toggle('is-active', on);
      audioBtn.setAttribute('aria-pressed', String(on));
    });
  }

  let gravity = 1.0;
  let mass = 1.0;
  let temp = 0.16;
  let pulse = 0;
  let supernovaBurst = 0;
  let catFlip = 0;
  let catHop = 0;
  let forceSleep = false;
  let isLightMode = false;
  let holdingSlow = false;
  let slowFactor = 0;

  let bubbleTimer = 0;
  let quipIdx = 0;
  function showCatBubble(text) {
    if (!bubbleEl) return;
    bubbleEl.textContent = text;
    bubbleEl.classList.add('is-visible');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubbleEl.classList.remove('is-visible'), 3400);
  }

  function setGravity(v) {
    gravity = Math.max(0.2, Math.min(2.5, v));
    if (gravSlider) gravSlider.value = gravity;
    if (valGrav) valGrav.textContent = `${gravity.toFixed(1)} G`;
  }

  function setMass(v) {
    mass = Math.max(0.5, Math.min(2.0, v));
    if (massSlider) massSlider.value = mass;
    if (valMass) valMass.textContent = `${mass.toFixed(1)} M☉`;
  }

  function setTemp(v) {
    temp = Math.max(0, Math.min(1, v));
    if (tempSlider) tempSlider.value = temp;
    const lbl = temp < 0.35 ? 'CYBER' : temp < 0.7 ? 'PLASMA' : 'EMBER';
    if (valTemp) valTemp.textContent = lbl;
    const colA = temp < 0.35 ? 0xa3ff53 : temp < 0.7 ? 0xe2f5ff : 0xf07124;
    const colB = temp < 0.35 ? 0x38bdf8 : temp < 0.7 ? 0x8b7aff : 0xffae5c;
    deckUniforms.uColorA.value.setHex(colA);
    deckUniforms.uColorB.value.setHex(colB);
    eyeUniforms.uColorA.value.setHex(colA);
    eyeUniforms.uColorB.value.setHex(colB);
    rayMatCyan.uniforms.uColor.value.setHex(colB);
    rayMatLime.uniforms.uColor.value.setHex(colA);
    beaconMat.uniforms.uColor.value.setHex(colB);
  }

  function triggerSupernova() {
    supernovaBurst = 1.0;
    pulse = 1.0;
    spatialAudio.triggerPulse('supernova');
    showCatBubble('✦ SUPERNOVA SHOCKWAVE — 10⁴⁴ J');
  }

  function triggerSingularity() {
    pulse = 1.0;
    setGravity(Math.max(gravity, 1.8));
    showCatBubble('◉ WARPING TO SINGULARITY EYE...');
    const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    window.scrollTo({ top: maxS * 0.86, behavior: 'smooth' });
  }

  function triggerCatFlip() {
    forceSleep = false;
    catFlip = 1.0;
    pulse = 0.85;
    spatialAudio.triggerPulse('chime');
    showCatBubble(CAT_QUIPS[quipIdx++ % CAT_QUIPS.length]);
  }

  function triggerCatPet() {
    forceSleep = false;
    catHop = 1.0;
    showCatBubble(CAT_QUIPS[quipIdx++ % CAT_QUIPS.length]);
  }

  gravSlider?.addEventListener('input', e => setGravity(parseFloat(e.target.value)));
  massSlider?.addEventListener('input', e => setMass(parseFloat(e.target.value)));
  tempSlider?.addEventListener('input', e => setTemp(parseFloat(e.target.value)));
  document.getElementById('ctrl-supernova')?.addEventListener('click', triggerSupernova);
  document.getElementById('ctrl-singularity')?.addEventListener('click', triggerSingularity);

  document.addEventListener('cyber-command', e => {
    const { action, value } = e.detail || {};
    if (action === 'pet') triggerCatPet();
    else if (action === 'flip') triggerCatFlip();
    else if (action === 'scan') { pulse = 1.0; showCatBubble('[SCAN] Orbital perimeter secure · 0 vulns'); }
    else if (action === 'lamp') {
      const next = temp < 0.35 ? 0.5 : temp < 0.7 ? 0.92 : 0.16;
      setTemp(next);
      showCatBubble('Cycled Cosmic Spectrum Lighting');
    }
    else if (action === 'sleep') { forceSleep = true; showCatBubble('Zero-G sleep mode... zzz'); }
    else if (action === 'supernova') triggerSupernova();
    else if (action === 'blackhole') triggerSingularity();
    else if (action === 'gravity') setGravity(Number(value));
    else if (action === 'mass') setMass(Number(value));
    else if (action === 'temp') {
      const map = { cyber: 0.16, plasma: 0.5, ember: 0.92 };
      setTemp(map[value] ?? 0.16);
      showCatBubble(`Spectrum → ${String(value).toUpperCase()}`);
    }
  });

  function syncTheme() {
    isLightMode = document.body.classList.contains('professional-theme');
    skyUniforms.uLightMode.value = isLightMode ? 1.0 : 0.0;
    deckUniforms.uLightMode.value = isLightMode ? 1.0 : 0.0;
    if (isLightMode) {
      hemi.intensity = 1.85;
      keyLight.intensity = 2.6;
      limeMat.color.setHex(0x16a34a);
      limeMat.emissive.setHex(0x16a34a);
      cyanMat.color.setHex(0x0284c7);
      cyanMat.emissive.setHex(0x0284c7);
      starMat.opacity = 0.32;
      sceneFog.color.copy(fogLight);
      sceneFog.density = 0.0046;
    } else {
      hemi.intensity = 1.3;
      keyLight.intensity = 2.25;
      limeMat.color.setHex(0xa3ff53);
      limeMat.emissive.setHex(0xa3ff53);
      cyanMat.color.setHex(0x38bdf8);
      cyanMat.emissive.setHex(0x38bdf8);
      starMat.opacity = 0.82;
      sceneFog.color.copy(fogDarkHorizon);
      sceneFog.density = 0.0056;
    }
  }
  syncTheme();
  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // Pointer Raycasting & HOLD TO SLOW Time Dilation
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let ptrX = 0;
  let ptrY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  let pointerDownTime = 0;

  function isInteractiveDOM(target) {
    return Boolean(
      target && target.closest && target.closest(
        'a, button, input, textarea, .site-header, .terminal-modal-box, .holo-popup-box, .cosmic-lab, .cinema-hud, .cinema-topbar, .act-story-card, .cinema-hero-actions'
      )
    );
  }

  let slowHoldTimer = 0;
  function setSlow(on, immediate = false) {
    clearTimeout(slowHoldTimer);
    if (!on) {
      holdingSlow = false;
      if (slowmoRing) slowmoRing.classList.remove('is-active');
      if (slowBtn) {
        slowBtn.classList.remove('is-active');
        slowBtn.textContent = '◎ HOLD TO SLOW';
      }
      return;
    }
    const activate = () => {
      holdingSlow = true;
      if (slowmoRing) slowmoRing.classList.add('is-active');
      if (slowBtn) {
        slowBtn.classList.add('is-active');
        slowBtn.textContent = '◎ SLOWING (0.18×)';
      }
    };
    if (immediate) activate();
    else slowHoldTimer = window.setTimeout(activate, 140);
  }

  slowBtn?.addEventListener('pointerdown', e => { e.stopPropagation(); setSlow(true, true); });
  window.addEventListener('pointerdown', e => {
    if (hasOpenModal() || isInteractiveDOM(e.target)) return;
    pointerDownTime = performance.now();
    setSlow(true, false);
  });
  window.addEventListener('pointerup', () => setSlow(false));
  window.addEventListener('pointercancel', () => setSlow(false));

  window.addEventListener('pointermove', e => {
    ptrX = (e.clientX / Math.max(1, innerWidth)) - 0.5;
    ptrY = (e.clientY / Math.max(1, innerHeight)) - 0.5;
    skyUniforms.uMouse.value.set(e.clientX / Math.max(1, innerWidth), 1 - e.clientY / Math.max(1, innerHeight));

    if (hasOpenModal() || isInteractiveDOM(e.target)) {
      if (tooltipEl) tooltipEl.classList.remove('is-visible');
      document.body.classList.remove('world-hover-pointer');
      return;
    }

    ndc.set(ptrX * 2, -ptrY * 2);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(clickable, false);
    if (hits.length) {
      const kind = hits[0].object.userData.kind;
      document.body.classList.add('world-hover-pointer');
      if (tooltipEl) {
        const labels = {
          monitor: '>_ Click Holo-Monitor to launch Command Terminal',
          cat: 'Click Robo Cyber-Cat for 360° Zero-G Backflip',
          spire: '✦ Click Quantum Spire → About Dhiyan Pop-Up',
          cruiser: '⚡ Click Spaceship Cruiser → Projects Pop-Up',
          stargate: '◈ Click Stargate Ring → Tech Stack Pop-Up',
          singularity: '◎ Click Singularity Eye → Certs, CV & Contact',
        };
        tooltipEl.textContent = labels[kind] || '';
        tooltipEl.style.left = `${Math.min(innerWidth - 290, e.clientX + 16)}px`;
        tooltipEl.style.top = `${Math.max(16, e.clientY - 38)}px`;
        tooltipEl.classList.add('is-visible');
      }
    } else {
      document.body.classList.remove('world-hover-pointer');
      if (tooltipEl) tooltipEl.classList.remove('is-visible');
    }
  }, { passive: true });

  window.addEventListener('click', e => {
    if (hasOpenModal() || isInteractiveDOM(e.target)) return;
    if (performance.now() - pointerDownTime > 380) return;
    ndc.set((e.clientX / Math.max(1, innerWidth)) * 2 - 1, -(e.clientY / Math.max(1, innerHeight)) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(clickable, false);
    if (!hits.length) {
      pulse = 0.72;
      return;
    }
    const kind = hits[0].object.userData.kind;
    if (kind === 'monitor') document.dispatchEvent(new CustomEvent('open-terminal-modal'));
    else if (kind === 'cat') triggerCatFlip();
    else if (kind === 'spire') openPopup('about');
    else if (kind === 'cruiser') openPopup('projects');
    else if (kind === 'stargate') openPopup('stack');
    else if (kind === 'singularity') openPopup('contact');
  });

  // Scroll + Butter-Smooth Infinite Loop through Singularity Eye
  let scrollProgress = 0;
  let smoothScroll = 0;
  let smoothVelocity = 0;
  let lastActIdx = -1;
  let loopLockUntil = 0;
  let warpFlash = 0;

  function updateScroll() {
    if (hasOpenModal()) return;
    const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxS));
    if (scrollProgress >= 0.996 && performance.now() > loopLockUntil) {
      loopLockUntil = performance.now() + 950;
      warpFlash = 1.0;
      window.scrollTo({ top: 2, behavior: 'instant' });
      scrollProgress = 0;
      smoothScroll = 0;
    }
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 769 ? 1.35 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(innerWidth, innerHeight, false);
    skyUniforms.uRes.value.set(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr));
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  let lastNow = performance.now();
  let lastScreenDraw = -1;
  let alive = true;
  let rafId = 0;
  const dummy = new THREE.Object3D();
  const camTarget = new THREE.Vector3();
  const catLocalPos = new THREE.Vector3(3.1, -0.8, -6.3);
  const monLocalPos = new THREE.Vector3(-3.5, -0.5, -7.4);
  const projPos = new THREE.Vector3();

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    if (!alive || document.hidden) {
      lastNow = now;
      return;
    }
    const rawDt = reduced.matches ? 0 : Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;

    // Frame-rate independent exponential smoothing!
    const ptrEase = 1 - Math.exp(-rawDt * 7.5);
    smoothPtrX += (ptrX - smoothPtrX) * ptrEase;
    smoothPtrY += (ptrY - smoothPtrY) * ptrEase;

    const targetSlow = holdingSlow ? 1 : 0;
    slowFactor += (targetSlow - slowFactor) * (1 - Math.exp(-rawDt * 8.0));
    const timeScale = 1 - slowFactor * 0.82;
    const dt = rawDt * timeScale;
    elapsed += dt;

    const prev = smoothScroll;
    const scrollRate = holdingSlow ? 2.5 : 6.8;
    smoothScroll += (scrollProgress - smoothScroll) * (1 - Math.exp(-rawDt * scrollRate));
    const instantVel = Math.min(1.5, Math.abs(smoothScroll - prev) * 38);
    smoothVelocity += (instantVel - smoothVelocity) * (1 - Math.exp(-rawDt * 8.0));

    if (pulse > 0) pulse = Math.max(0, pulse - rawDt * 1.25);
    if (supernovaBurst > 0) supernovaBurst = Math.max(0, supernovaBurst - rawDt * 0.65);
    if (warpFlash > 0) warpFlash = Math.max(0, warpFlash - rawDt * 1.9);

    // Smooth Singularity Pupil Warp-Crossfade Overlay
    if (warpFlashEl) {
      const portalBloom = Math.max(warpFlash * 0.72, smoothstep(0.955, 0.996, smoothScroll) * 0.62);
      warpFlashEl.style.opacity = portalBloom.toFixed(3);
    }

    // Update Act HUD & Floating Readable Act Story Cards (1:1 synced with 20 spline segments!)
    const actIdx = smoothScroll < 0.20 ? 0 : smoothScroll < 0.45 ? 1 : smoothScroll < 0.60 ? 2 : smoothScroll < 0.80 ? 3 : 4;
    if (actIdx !== lastActIdx) {
      lastActIdx = actIdx;
      const act = ACTS[actIdx];
      if (actCodeEl) actCodeEl.textContent = act.code;
      if (actNameEl) actNameEl.textContent = act.name;
      if (scrollHintEl) scrollHintEl.textContent = act.scrollHint;
      if (metricEl) metricEl.textContent = act.metric;
      if (actPopBtn) actPopBtn.dataset.currentPopup = act.popId;
      if (actPopLabel) actPopLabel.textContent = act.popLabel;
      actBars.forEach((b, i) => b.classList.toggle('is-active', i === actIdx));
    }

    // Reveal the matching auto-readable portfolio story card smoothly for Acts II–V (Act I uses Center Hero!)
    const inEyeZoom = smoothScroll > 0.92;
    storyCards.forEach(card => {
      const targetAct = Number(card.dataset.storyAct);
      const isActive = !inEyeZoom && targetAct === actIdx && actIdx > 0;
      card.classList.toggle('is-active', isActive);
      card.setAttribute('aria-hidden', String(!isActive));
    });

    // Smoothly fade Monumental Hero Overlay in Act I
    if (heroOverlay) {
      const heroAlpha = 1 - smoothstep(0.06, 0.18, smoothScroll);
      heroOverlay.style.opacity = heroAlpha.toFixed(3);
      heroOverlay.style.pointerEvents = heroAlpha > 0.22 ? 'auto' : 'none';
      heroOverlay.style.transform = `translate3d(0, ${(-smoothScroll * 78).toFixed(1)}px, 0) scale(${(1 + smoothScroll * 0.14).toFixed(3)})`;
    }

    // Dynamic atmospheric fog tint transition across Cosmic Horizon -> Shipyard
    if (!isLightMode) {
      const sanctumBlend = smoothstep(0.46, 0.62, smoothScroll);
      sceneFog.color.lerpColors(fogDarkHorizon, fogDarkSanctum, sanctumBlend);
      sceneFog.density = lerp(0.0056, 0.0044, sanctumBlend);
    }

    // Update Spatial Audio
    spatialAudio.update({ progress: smoothScroll, slowMo: slowFactor, ptrX: smoothPtrX, gravity });

    // Update Shader Uniforms
    skyUniforms.uTime.value = elapsed;
    skyUniforms.uPhase.value = smoothScroll;
    skyUniforms.uVelocity.value = smoothVelocity;
    skyUniforms.uGravity.value = gravity;
    skyUniforms.uMass.value = mass;
    skyUniforms.uTemp.value = temp;
    skyUniforms.uPulse.value = pulse;
    skyUniforms.uSupernova.value = supernovaBurst;
    deckUniforms.uTime.value = elapsed;
    eyeUniforms.uTime.value = elapsed;
    eyeUniforms.uAlpha.value = smoothstep(0.60, 0.78, smoothScroll);

    starField.rotation.y = elapsed * 0.007 * gravity;

    // 1. Act I & II: Quantum Spire + Cruiser + Drones
    const spireVisible = smoothScroll < 0.66;
    spireGroup.visible = spireVisible;
    horizonDeck.visible = spireVisible;
    cruiserGroup.visible = smoothScroll < 0.56;

    if (spireVisible) {
      starCoreGroup.scale.setScalar((0.88 + mass * 0.24) * (1 + Math.sin(elapsed * 2.8) * 0.04));
      gyroRings.forEach((g, i) => {
        g.rotation.x += dt * (0.42 + i * 0.18) * gravity;
        g.rotation.y += dt * (i % 2 === 0 ? 0.6 : -0.5) * gravity;
      });
      beaconPivot.rotation.y = elapsed * 0.45 + smoothPtrX * 0.85;
      spireCollars.forEach((c, i) => {
        c.scale.setScalar(1 + Math.sin(elapsed * 2.2 - i * 0.7) * 0.03);
      });
    }

    if (cruiserGroup.visible) {
      const cruiseT = ((elapsed * 0.04 + smoothScroll * 0.85) % 1);
      cruiserGroup.position.x = lerp(-34, 34, cruiseT);
      cruiserGroup.position.y = 24.4 + Math.sin(elapsed * 0.65) * 0.85;
      cruiserGroup.rotation.z = Math.sin(elapsed * 0.5) * 0.035;
      cruiserGroup.rotation.x = 0.11;
      strobeMat.color.setHex(Math.sin(elapsed * 5.0) > 0 ? 0xa3ff53 : 0x38bdf8);
    }

    spireDrones.forEach(d => {
      d.mesh.visible = spireVisible;
      if (!spireVisible) return;
      const a = d.offset + elapsed * d.speed * gravity;
      d.mesh.position.set(
        Math.cos(a) * d.radius,
        d.yBase + Math.sin(a * 2.0) * 1.1,
        Math.sin(a) * d.radius
      );
      d.mesh.lookAt(
        Math.cos(a + 0.15) * d.radius,
        d.yBase + Math.sin((a + 0.15) * 2.0) * 1.1,
        Math.sin(a + 0.15) * d.radius
      );
    });

    // 2. Act III: Warp Breach Veil Rings & Rising Quantum Orbs
    const veilVis = smoothScroll > 0.30 && smoothScroll < 0.70;
    veilGroup.visible = veilVis;
    orbInst.visible = veilVis;
    if (veilVis) {
      const veilAlpha = smoothstep(0.32, 0.44, smoothScroll) * (1 - smoothstep(0.56, 0.68, smoothScroll));
      orbMat.opacity = 0.52 * veilAlpha;
      veilRings.forEach((r, i) => {
        r.mesh.rotation.z = elapsed * (i % 2 === 0 ? 0.55 : -0.48) * gravity;
        r.mat.opacity = (0.14 + veilAlpha * 0.26) * veilAlpha;
      });
      for (let i = 0; i < orbCount; i++) {
        const o = orbData[i];
        const y = 26 + ((o.y - 26 + elapsed * o.sp * (0.7 + gravity * 0.4)) % 44);
        dummy.position.set(o.x + Math.sin(elapsed * 1.4 + o.ph) * 0.6, y, o.z);
        dummy.scale.setScalar(o.s);
        dummy.rotation.set(elapsed + o.ph, elapsed * 0.7, 0);
        dummy.updateMatrix();
        orbInst.setMatrixAt(i, dummy.matrix);
      }
      orbInst.instanceMatrix.needsUpdate = true;
    }

    // 3. Act IV: Orbital Shipyard Stargate Rings + Drone Squadrons + Holo-Cubes
    const sanctumVis = smoothScroll > 0.42;
    sanctumGroup.visible = sanctumVis;
    if (sanctumVis) {
      stargateRings.forEach(r => {
        r.mainArc.rotation.z += dt * r.speed * gravity;
        r.innerGlow.rotation.z = r.mainArc.rotation.z;
      });
      for (let i = 0; i < squadCount; i++) {
        const s = squadData[i];
        const a = s.angleOff + elapsed * (0.85 + s.band * 0.22);
        const nx = Math.cos(a) * s.rad + Math.sin(elapsed * 0.7 + s.band) * 2.2;
        const ny = s.yOff + Math.sin(a * 1.5) * 2.4;
        const nz = s.zOff + Math.cos(elapsed * 0.5 + s.band) * 4.5;
        dummy.position.set(nx, ny, nz);
        dummy.lookAt(
          Math.cos(a + 0.12) * s.rad + Math.sin(elapsed * 0.7 + s.band) * 2.2,
          s.yOff + Math.sin((a + 0.12) * 1.5) * 2.4,
          nz
        );
        dummy.scale.setScalar(1.0);
        dummy.updateMatrix();
        squadInst.setMatrixAt(i, dummy.matrix);
      }
      squadInst.instanceMatrix.needsUpdate = true;

      holoCubes.forEach(c => {
        c.group.position.y = c.by + Math.sin(elapsed * 1.3 + c.phase) * 0.9;
        c.group.rotation.y = elapsed * 0.65 + c.phase;
        c.group.rotation.x = elapsed * 0.38;
      });
    }

    // 4. Act V: Singularity Eye Portal
    singularityGroup.visible = smoothScroll > 0.58;
    if (singularityGroup.visible) {
      const sScale = 0.88 + mass * 0.2;
      singularityGroup.scale.setScalar(sScale);
      eyeRing1.rotation.z = elapsed * 0.22 * gravity;
      eyeRing2.rotation.z = -elapsed * 0.35 * gravity;
      eyeRing2.rotation.x = Math.sin(elapsed * 0.4) * 0.22;
      eyeRing3.rotation.z = elapsed * 0.48 * gravity;
    }

    // 5. Continuous C2-Smooth CatmullRomCurve3 Camera Flight!
    const u = Math.max(0, Math.min(1, smoothScroll));
    camCurve.getPoint(u, camera.position);
    lookCurve.getPoint(u, camTarget);

    const parallaxScale = 1 - smoothstep(0.84, 0.96, u);
    camera.position.x += smoothPtrX * 1.65 * parallaxScale;
    camera.position.y -= smoothPtrY * 1.0 * parallaxScale;

    const targetFov = 48 + smoothVelocity * 8.5 + slowFactor * 3.0;
    if (Math.abs(camera.fov - targetFov) > 0.04) {
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-rawDt * 8.0));
      camera.updateProjectionMatrix();
    }
    camera.lookAt(camTarget);

    // Smooth continuous banking roll during Act III breach (u = 0.45..0.60)
    const breachRoll = smoothstep(0.44, 0.525, u) * (1 - smoothstep(0.525, 0.61, u)) * 0.32;
    camera.rotation.z += breachRoll - smoothPtrX * 0.038 * parallaxScale;
    camera.updateMatrixWorld(true);

    // 6. Camera-Local Zero-Lag Robo Cyber-Cat & Floating Holo-Terminal Placement!
    const compact = innerWidth < 900;
    const hideCompanion = smoothstep(0.84, 0.93, u);
    const compScale = Math.max(0.001, 1 - hideCompanion);

    // Place Robo-Cat on LEFT side during Acts II–V (so right side stays clear for readable Story Card!)
    const targetCatSide = u < 0.16 ? 1 : -1;
    const targetLocalX = (compact ? 1.35 : 3.05) * targetCatSide;
    const targetLocalY = -0.82 + Math.sin(elapsed * 1.8) * 0.16;
    const targetLocalZ = compact ? -5.8 : -6.2;

    const catEase = 1 - Math.exp(-rawDt * 5.2);
    catLocalPos.x += (targetLocalX - catLocalPos.x) * catEase;
    catLocalPos.y += (targetLocalY - catLocalPos.y) * catEase;
    catLocalPos.z += (targetLocalZ - catLocalPos.z) * catEase;

    catRoot.position.copy(catLocalPos).applyMatrix4(camera.matrixWorld);
    catRoot.scale.setScalar(compScale);
    catRoot.visible = compScale > 0.03;
    catRoot.lookAt(camera.position);
    catRoot.rotateY(catLocalPos.x > 0 ? -Math.PI * 0.36 : Math.PI * 0.36);
    catRoot.rotateZ(-smoothVelocity * 0.14 * Math.sign(catLocalPos.x || 1));
    padRing.rotation.z = elapsed * 2.0;

    const sleeping = forceSleep && catFlip <= 0.01 && catHop <= 0.01;
    const walkAmp = sleeping ? 0 : Math.min(1, 0.3 + smoothVelocity * 2.2);
    legs.forEach(leg => {
      leg.rotation.z = Math.sin(elapsed * 7.5 + leg.userData.phase) * 0.4 * walkAmp;
    });
    tailGroup.rotation.y = Math.sin(elapsed * (sleeping ? 1.5 : 4.2)) * 0.34;
    catBodyGroup.scale.y = sleeping ? 0.85 + Math.sin(elapsed * 1.6) * 0.04 : 1.0;
    headGroup.rotation.y = smoothPtrX * 0.4;
    headGroup.rotation.x = -smoothPtrY * 0.25;

    if (catFlip > 0.001) {
      catFlip = Math.max(0, catFlip - rawDt * 1.35);
      catBodyGroup.position.y = Math.sin(catFlip * Math.PI) * 0.65;
      catBodyGroup.rotation.z = (1 - catFlip) * Math.PI * 2;
    } else if (catHop > 0.001) {
      catHop = Math.max(0, catHop - rawDt * 2.1);
      catBodyGroup.position.y = Math.sin(catHop * Math.PI) * 0.32;
      catBodyGroup.rotation.z = 0;
    } else {
      catBodyGroup.position.y = 0;
      catBodyGroup.rotation.z = 0;
    }

    zSprites.forEach(z => {
      if (!sleeping) { z.sm.opacity = 0; return; }
      const cyc = (elapsed * 0.26 + z.off) % 1;
      z.sp.position.set(-0.3 + cyc * 0.25, 0.56 + cyc * 0.45, 0.05);
      z.sm.opacity = Math.sin(cyc * Math.PI) * 0.82;
    });

    // Floating 3D Holo-Terminal Monitor hovers cleanly on LEFT side in Act I & IV!
    const showMonitor = (!compact) && (u < 0.14 || (u > 0.58 && u < 0.79));
    companionGroup.visible = showMonitor;
    if (showMonitor) {
      monLocalPos.set(-3.45, u > 0.5 ? 0.65 + Math.sin(elapsed * 1.1) * 0.1 : -0.45 + Math.sin(elapsed * 1.1) * 0.1, -7.4);
      companionGroup.position.copy(monLocalPos).applyMatrix4(camera.matrixWorld);
      companionGroup.lookAt(camera.position);
      companionGroup.rotateY(0.24);
      mHoloBase.rotation.z = elapsed * 0.7;

      if (elapsed - lastScreenDraw > 0.16) {
        monitorTex.draw(elapsed, isLightMode);
        lastScreenDraw = elapsed;
      }
    }

    if (bubbleEl && bubbleEl.classList.contains('is-visible')) {
      projPos.copy(catRoot.position).add(new THREE.Vector3(0, 0.78, 0)).project(camera);
      const sx = (projPos.x * 0.5 + 0.5) * innerWidth;
      const sy = (-projPos.y * 0.5 + 0.5) * innerHeight;
      bubbleEl.style.left = `${Math.max(120, Math.min(innerWidth - 120, sx))}px`;
      bubbleEl.style.top = `${Math.max(82, Math.min(innerHeight - 80, sy))}px`;
    }

    renderer.clear();
    renderer.render(bgScene, bgCamera);
    renderer.clearDepth();
    renderer.render(scene, camera);
  }

  monitorTex.draw(0, isLightMode);
  rafId = requestAnimationFrame(animate);

  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    alive = false;
    cancelAnimationFrame(rafId);
  }, { once: true });

  addEventListener('pagehide', e => {
    if (e.persisted) return;
    alive = false;
    cancelAnimationFrame(rafId);
    themeObserver.disconnect();
    spatialAudio.dispose();
    envRT.dispose();
    renderer.dispose();
  }, { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCyberWorld);
} else {
  initCyberWorld();
}
