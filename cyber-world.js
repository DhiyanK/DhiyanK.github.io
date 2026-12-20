import * as THREE from './vendor/three.module.js';

/**
 * THE LAST STAR × HOLOGRAM STEALTH — True Z-Axis Dive-In 3D Cosmic Portfolio Engine
 *
 * Scrolling flies the viewer FORWARD through 3D space INTO every cosmic phase:
 *   Pass 1 (Full-Screen GLSL Volumetric Universe Shader):
 *     - Dynamic dive-in zoom & gravitational lensing warp
 *     - Phase I   (0.00–0.18): Entering Volumetric Nebula Genesis
 *     - Phase II  (0.18–0.36): Diving Into Collapsing Cosmic Dust Vortex
 *     - Phase III (0.36–0.56): Flying Into Boiling Procedural Plasma Star
 *     - Phase IV  (0.56–0.72): Blasting Through Supernova Shockwave
 *     - Phase V   (0.72–0.88): Plunging Into Gravitationally Lensed Black Hole
 *     - Crossing  (0.86–0.92): Relativistic Wormhole Singularity Exit Flash
 *     - Phase VI  (0.88–1.00): Emerging Into a Newly Forming Universe
 *
 *   Pass 2 (True 3D Forward-Flight Space Corridor):
 *     - 2,400 GPU-Accelerated 3D Warp Stars rushing past the camera along +Z
 *     - 18 3D Cosmic Tunnel / Accretion / Shockwave / Event-Horizon Rings you fly THROUGH
 *     - Open-Space 3D Holo-Desk & Live Monitor (flies past camera on scroll; click -> Terminal)
 *     - Roaming 3D Cyber-Cat Companion banking alongside you in zero-G
 */

const CAT_QUIPS = [
  'Hold tight — diving into the core!',
  'Try "supernova" or "gravity 2.2" in shell >_',
  'Click the holo-monitor for Event Horizon shell!',
  'Zero-G purring at warp speed... [OK]',
  'Gravitational lensing calibrated · Visor nominal',
  'Try "temp ember" or "flip" in Terminal!',
];

const COSMIC_EPOCHS = [
  { max: 0.18, name: 'I · NEBULA GENESIS', metric: 'ρ = 1.4e-21 g/cm³' },
  { max: 0.36, name: 'II · COLLAPSE', metric: 'v_esc = 420 km/s' },
  { max: 0.56, name: 'III · STELLAR IGNITION', metric: 'L = 3.8e26 W · PLASMA' },
  { max: 0.72, name: 'IV · SUPERNOVA', metric: 'E = 10⁴⁴ J · SHOCKWAVE' },
  { max: 0.88, name: 'V · EVENT HORIZON', metric: 'r_s = 2GM/c² · LENSING' },
  { max: 1.01, name: 'VI · COSMIC REBIRTH', metric: 'S₀ → NEW UNIVERSE' },
];

// =========================================================================
// GLSL SHADERS — PASS 1: DIVE-IN VOLUMETRIC COSMIC UNIVERSE
// =========================================================================
const COSMIC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const COSMIC_FRAG = /* glsl */ `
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
  uniform float uSupernovaBurst;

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
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  vec3 getPrimary(float t) {
    vec3 cyber = vec3(0.64, 1.0, 0.33);   // #A3FF53 Acid-Lime
    vec3 hot   = vec3(0.86, 0.96, 1.0);   // White-hot plasma
    vec3 ember = vec3(0.95, 0.45, 0.14);  // #F07124 Ember Orange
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
    uv += (uMouse - 0.5) * 0.075;

    // Phase envelopes
    float wNebula    = 1.0 - smoothstep(0.14, 0.32, uPhase);
    float wCollapse  = smoothstep(0.12, 0.25, uPhase) * (1.0 - smoothstep(0.32, 0.44, uPhase));
    float wStar      = smoothstep(0.30, 0.42, uPhase) * (1.0 - smoothstep(0.56, 0.66, uPhase));
    float wSupernova = smoothstep(0.54, 0.62, uPhase) * (1.0 - smoothstep(0.70, 0.79, uPhase));
    float wBlackHole = smoothstep(0.68, 0.77, uPhase) * (1.0 - smoothstep(0.86, 0.93, uPhase));
    float wRebirth   = smoothstep(0.88, 0.96, uPhase);

    // Local dive progression inside each phase (makes you feel like plunging INTO it!)
    float nebDive  = clamp(uPhase / 0.24, 0.0, 1.0);
    float starDive = clamp((uPhase - 0.30) / 0.26, 0.0, 1.0);
    float bhDive   = clamp((uPhase - 0.68) / 0.20, 0.0, 1.0);

    vec3 cPrim = getPrimary(uTemp);
    vec3 cSec  = getSecondary(uTemp);

    // Gravitational lensing grows dramatically as you dive INTO the Black Hole!
    float r0 = length(uv);
    float bhR = (0.11 + bhDive * 0.17) * uMass;
    float lens = (wBlackHole * (0.022 + bhDive * 0.036) + wCollapse * 0.012) * uGravity * uMass;
    vec2 wUv = uv * (1.0 - lens / max(r0 * r0, 0.005));
    float r = length(wUv);
    float ang = atan(wUv.y, wUv.x);

    vec3 col = vec3(0.006, 0.011, 0.02);

    // Radial Hyperspace Tunnel Streaks when scrolling fast!
    float warpSpeed = clamp(uVelocity * 1.4, 0.0, 1.0);
    if (warpSpeed > 0.02) {
      float streaks = pow(noise(vec2(ang * 24.0, r0 * 4.5 - uPhase * 32.0 - uTime * 3.0)), 4.0);
      col += mix(cSec, cPrim, 0.5) * streaks * smoothstep(0.08, 0.65, r0) * warpSpeed * 0.95;
    }

    // 1. VOLUMETRIC NEBULA TUNNEL (Zooms inward as you enter!)
    vec2 nebUv = wUv * (1.35 - nebDive * 0.58);
    vec2 q = vec2(fbm(nebUv * 2.1 + uTime * 0.05), fbm(nebUv * 2.1 - uTime * 0.04 + 4.2));
    float neb = fbm(nebUv * 2.3 + q * 2.1 + vec2(uTime * 0.035, -uPhase * 1.6));
    float nebGlow = pow(clamp(neb, 0.0, 1.0), 2.05);
    col += mix(cSec * 0.55, cPrim * 0.72, q.x) * nebGlow * (0.24 + wNebula * 1.15 + wRebirth * 0.95);

    // 2. GRAVITATIONAL COLLAPSE VORTEX FUNNEL (Pulls inward toward center!)
    if (wCollapse > 0.01) {
      float tunnelDepth = 0.55 / max(r, 0.07) - uPhase * 12.0 - uTime * 1.6;
      float vortex = fbm(vec2(ang * 3.0 + r * 7.5 * uGravity, tunnelDepth));
      float funnel = smoothstep(0.06, 0.45, r) * exp(-r * 1.6) * (0.45 + 0.95 * vortex);
      col += mix(cSec, cPrim, smoothstep(0.55, 0.1, r)) * funnel * wCollapse * 1.85;
    }

    // 3. FLYING INTO THE BOILING PLASMA STAR (Star looms larger as you approach!)
    if (wStar > 0.01) {
      float starR = (0.14 + starDive * 0.24) * uMass;
      float dStar = r0 / starR;
      float corona = exp(-max(dStar - 0.82, 0.0) * 2.8) * (0.85 + starDive * 0.45);
      float rays = pow(0.5 + 0.5 * sin(ang * 12.0 + uTime * 0.9 + fbm(uv * 5.0) * 4.0), 3.0);
      col += mix(cSec, cPrim, 0.55) * corona * (0.72 + 0.38 * rays) * wStar * 1.35;

      if (dStar < 1.0) {
        float z = sqrt(max(0.0, 1.0 - dStar * dStar));
        vec2 sUv = (uv / starR) / (0.62 + 0.38 * z);
        float plasma = fbm(sUv * 4.5 + vec2(uTime * 0.36, -uTime * 0.22));
        float cells = fbm(sUv * 9.0 - plasma * 2.5 + uTime * 0.45);
        float limb = pow(1.0 - z, 2.1);
        vec3 starCol = mix(cPrim * 0.88, vec3(1.0, 0.99, 0.94), smoothstep(0.32, 0.82, cells));
        starCol += cSec * limb * 1.15;
        col = mix(col, starCol * 1.35, wStar);
      }
    }

    // 4. BLASTING THROUGH THE SUPERNOVA SHOCKWAVE
    if (wSupernova > 0.01 || uSupernovaBurst > 0.01) {
      float snLocal = clamp((uPhase - 0.54) / 0.22, 0.0, 1.0);
      float activeLocal = uSupernovaBurst > 0.01 ? (1.0 - uSupernovaBurst) : snLocal;
      float weight = max(wSupernova, uSupernovaBurst);
      float shockR = 0.06 + activeLocal * 1.25 * uMass;
      float ring1 = exp(-pow((r0 - shockR) * 15.0, 2.0));
      float ring2 = exp(-pow((r0 - shockR * 0.65) * 18.0, 2.0));
      float turb = fbm(vec2(ang * 6.0, r0 * 8.0 - uTime * 2.8));
      float flash = exp(-r0 * 3.8) * (1.0 - activeLocal * 0.72);
      vec3 snCol = mix(cSec, vec3(1.0), 0.55) * (ring1 + ring2 * 0.65) * (0.7 + 0.85 * turb) * 2.2
                 + mix(cPrim, vec3(1.0), 0.7) * flash * 2.3;
      col += snCol * weight;
    }

    // 5. PLUNGING INTO THE RELATIVISTIC BLACK HOLE EVENT HORIZON
    if (wBlackHole > 0.01) {
      vec2 dUv = vec2(uv.x, uv.y * (3.6 - bhDive * 1.1));
      float dR = length(dUv);
      float dMask = smoothstep(bhR * 1.06, bhR * 1.55, dR) * exp(-max(dR - bhR * 1.38, 0.0) * 3.4);
      float dNoise = fbm(vec2(atan(dUv.y, dUv.x) * 3.0 - uTime * 2.4 * uGravity, dR * 11.0));
      float doppler = 0.7 + 0.6 * clamp(-uv.x / max(dR, 0.05), -1.0, 1.0);

      float einsteinHalo = exp(-pow((r0 - bhR * 1.28) * 22.0, 2.0));
      float photonRing = exp(-pow((r0 - bhR * 1.04) * 52.0, 2.0));

      vec3 accCol = mix(cSec, cPrim, dNoise) * dMask * (0.68 + 0.92 * dNoise) * doppler * 2.4;
      accCol += mix(cSec, vec3(1.0), 0.62) * einsteinHalo * 1.25;
      accCol += vec3(1.0, 0.98, 0.94) * photonRing * 2.2;

      float horizon = smoothstep(bhR * 1.02, bhR * 0.94, r0);
      col = mix(col + accCol * wBlackHole, vec3(0.001, 0.002, 0.005), horizon * wBlackHole);
      if (uv.y < 0.05 && uv.y > -0.1) {
        col += accCol * wBlackHole * 0.82 * smoothstep(0.05, -0.02, uv.y);
      }
    }

    // SINGULARITY WORMHOLE CROSSING FLASH (0.85 -> 0.92: diving THROUGH to Rebirth!)
    float wormhole = exp(-pow((uPhase - 0.885) * 28.0, 2.0));
    if (wormhole > 0.01) {
      float tunnel = exp(-r0 * (2.6 - wormhole * 1.4));
      col += mix(cSec, vec3(1.0), 0.65) * tunnel * wormhole * 1.6;
    }

    // 6. REBIRTH NEW UNIVERSE
    if (wRebirth > 0.01) {
      float seed = exp(-r0 * 4.8) * (0.8 + 0.35 * sin(uTime * 2.4));
      col += mix(cPrim, cSec, 0.45) * seed * wRebirth * 1.5;
    }

    // Interactive Click Shockwave
    if (uPulse > 0.001) {
      float pr = (1.0 - uPulse) * 1.2;
      float pRing = exp(-pow((r0 - pr) * 22.0, 2.0)) * uPulse;
      col += mix(cPrim, vec3(1.0), 0.45) * pRing * 1.25;
    }

    // ACES Filmic Tone Mapping
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = clamp(col, 0.0, 1.0);

    if (uLightMode > 0.5) {
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 lightCanvas = vec3(0.945, 0.968, 0.985);
      vec3 lightTint = mix(vec3(0.01, 0.52, 0.78), vec3(0.08, 0.50, 0.24), clamp(lum * 1.6, 0.0, 1.0));
      col = mix(lightCanvas, lightTint, clamp(lum * 0.62, 0.0, 0.55));
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

// =========================================================================
// GLSL SHADERS — PASS 2: TRUE 3D FORWARD-WARP STARFIELD TUNNEL
// =========================================================================
const WARP_VERT = /* glsl */ `
  uniform float uFlightZ;
  uniform float uTime;
  uniform float uPhase;
  uniform float uVelocity;
  uniform float uGravity;
  uniform float uMass;
  uniform float uPixelRatio;

  attribute float aRadius;
  attribute float aAngle;
  attribute float aZOffset;
  attribute float aSize;
  attribute float aTint;

  varying float vTint;
  varying float vAlpha;

  void main() {
    float collapse = smoothstep(0.14, 0.34, uPhase) * (1.0 - smoothstep(0.36, 0.48, uPhase));
    float supernova = smoothstep(0.54, 0.65, uPhase) * (1.0 - smoothstep(0.70, 0.80, uPhase));
    float blackhole = smoothstep(0.68, 0.80, uPhase) * (1.0 - smoothstep(0.88, 0.95, uPhase));

    // Endless 3D Z-corridor flying straight TOWARD and PAST the camera!
    float span = 68.0;
    float z = mod(aZOffset + uFlightZ, span) - 58.0;

    float twist = (collapse + blackhole) * uGravity * 0.055 * (z + 58.0);
    float ang = aAngle + twist + uTime * 0.09 * uGravity;
    float rad = aRadius * (1.0 - min(0.45, (collapse + blackhole) * 0.18 * uGravity))
              + supernova * 2.6 * uMass;

    vec3 pos = vec3(cos(ang) * rad, sin(ang) * rad * 0.72, z);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);

    float depthFade = smoothstep(-58.0, -34.0, z) * smoothstep(9.0, 2.0, z);
    gl_PointSize = aSize * (1.0 + uVelocity * 1.45) * uPixelRatio * (22.0 / max(1.5, -mvPos.z));
    vTint = aTint;
    vAlpha = depthFade * (0.48 + 0.52 * clamp(uVelocity * 1.5, 0.0, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const WARP_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying float vTint;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 2.0);
    vec3 c = vTint < 0.4 ? uColorA : (vTint < 0.76 ? uColorB : vec3(0.97, 0.99, 1.0));
    gl_FragColor = vec4(c, soft * vAlpha * uOpacity);
  }
`;

function createStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x04070a);
  const panels = [
    { pos: [0, 6, 3], rot: [Math.PI / 2, 0, 0], scale: [10, 4, 1], color: 0xe6f9ff },
    { pos: [-6, 2, 2], rot: [0, Math.PI / 2.4, 0], scale: [6, 5, 1], color: 0xa3ff53 },
    { pos: [6, -1, 2], rot: [0, -Math.PI / 2.4, 0], scale: [6, 4, 1], color: 0x38bdf8 },
    { pos: [0, -5, 4], rot: [-Math.PI / 2.2, 0, 0], scale: [8, 3, 1], color: 0x0f2733 },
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
    ctx.fillStyle = lightMode ? '#0b1620' : '#04080d';
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.04)';
    for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 512, 2);

    ctx.fillStyle = '#0c1821';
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
    ctx.fillText('root@dhiyan-star:~  [CLICK TO OPEN SHELL]', 72, 19);

    const lines = [
      ['#a3ff53', '$ whoami'],
      ['#f1f5f9', 'dhiyan // security eng · MSc Data Science @ CUSAT'],
      ['#38bdf8', '$ ./dive --cosmic-time'],
      ['#a3ff53', '[OK] Scroll to fly INSIDE nebula -> black hole'],
      ['#94a3b8', '[OK] Post-Quantum Crypto · FastAPI · C · ML'],
      ['#38bdf8', '$ cybercat --mode zero-g'],
      ['#a3ff53', '[ONLINE] Click monitor or press ` for terminal'],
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
      ctx.fillStyle = i % 2 === 0 ? 'rgba(163,255,83,0.75)' : 'rgba(56,189,248,0.75)';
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
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // --- PASS 1: FULL-SCREEN DIVE-IN COSMIC SHADER ---
  const bgScene = new THREE.Scene();
  const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const cosmicUniforms = {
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
    uSupernovaBurst: { value: 0 },
  };
  bgScene.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: COSMIC_VERT,
        fragmentShader: COSMIC_FRAG,
        uniforms: cosmicUniforms,
        depthWrite: false,
        depthTest: false,
      })
    )
  );

  // --- PASS 2: 3D FORWARD-FLIGHT SPACE CORRIDOR ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 90);
  camera.position.set(0, 0.45, 8.2);

  const envRT = createStudioEnv(renderer);
  scene.environment = envRT.texture;

  const hemi = new THREE.HemisphereLight(0xd8f3ff, 0x071014, 1.15);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.position.set(-4, 6, 5);
  scene.add(keyLight);
  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 2.2);
  cyanRim.position.set(5, 2, -4);
  scene.add(cyanRim);

  // --- 2,400 3D FORWARD-WARP STARFIELD PARTICLES ---
  const starCount = innerWidth < 769 ? 850 : 2400;
  const starGeo = new THREE.BufferGeometry();
  const dummyPos = new Float32Array(starCount * 3);
  const aRadius = new Float32Array(starCount);
  const aAngle = new Float32Array(starCount);
  const aZOffset = new Float32Array(starCount);
  const aSize = new Float32Array(starCount);
  const aTint = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    aRadius[i] = 1.4 + Math.pow(Math.random(), 0.72) * 11.5;
    aAngle[i] = Math.random() * Math.PI * 2;
    aZOffset[i] = Math.random() * 68.0;
    aSize[i] = 0.8 + Math.random() * 2.1;
    aTint[i] = Math.random();
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(dummyPos, 3));
  starGeo.setAttribute('aRadius', new THREE.BufferAttribute(aRadius, 1));
  starGeo.setAttribute('aAngle', new THREE.BufferAttribute(aAngle, 1));
  starGeo.setAttribute('aZOffset', new THREE.BufferAttribute(aZOffset, 1));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
  starGeo.setAttribute('aTint', new THREE.BufferAttribute(aTint, 1));

  const warpUniforms = {
    uFlightZ: { value: 0 },
    uTime: { value: 0 },
    uPhase: { value: 0 },
    uVelocity: { value: 0 },
    uGravity: { value: 1.0 },
    uMass: { value: 1.0 },
    uPixelRatio: { value: Math.min(devicePixelRatio || 1, 1.75) },
    uColorA: { value: new THREE.Color(0xa3ff53) },
    uColorB: { value: new THREE.Color(0x38bdf8) },
    uOpacity: { value: 0.78 },
  };
  const warpMat = new THREE.ShaderMaterial({
    vertexShader: WARP_VERT,
    fragmentShader: WARP_FRAG,
    uniforms: warpUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  scene.add(new THREE.Points(starGeo, warpMat));

  // --- 18 3D COSMIC TUNNEL / ACCRETION / SHOCKWAVE RINGS YOU FLY THROUGH! ---
  const tunnelGroup = new THREE.Group();
  scene.add(tunnelGroup);
  const tunnelRings = [];
  const ringCount = 18;
  for (let i = 0; i < ringCount; i++) {
    const isMajor = i % 3 === 0;
    const rad = isMajor ? 4.4 : 3.2 + (i % 4) * 0.55;
    const tube = isMajor ? 0.022 : 0.012;
    const geo = new THREE.TorusGeometry(rad, tube, 10, 72);
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x38bdf8 : 0xa3ff53,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.z = i * 0.45;
    tunnelGroup.add(mesh);
    tunnelRings.push({ mesh, mat, baseOffset: (i / ringCount) * 72.0, speed: (i % 2 === 0 ? 1 : -1) * (0.18 + (i % 3) * 0.08) });
  }

  // Materials for 3D Holo-Desk & Cyber-Cat
  const armorMat = new THREE.MeshPhysicalMaterial({ color: 0x18222c, metalness: 0.9, roughness: 0.2, clearcoat: 1.0, clearcoatRoughness: 0.12 });
  const chromeMat = new THREE.MeshPhysicalMaterial({ color: 0xcbe4f5, metalness: 0.96, roughness: 0.12, clearcoat: 1.0 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1a24, metalness: 0.15, roughness: 0.08, transmission: 0.45, transparent: true, opacity: 0.72 });
  const limeMat = new THREE.MeshStandardMaterial({ color: 0xa3ff53, emissive: 0xa3ff53, emissiveIntensity: 1.75, roughness: 0.2 });
  const cyanMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.65, roughness: 0.2 });

  const clickable = [];
  function markClickable(obj, kind) {
    obj.traverse(ch => {
      if (ch.isMesh) {
        ch.userData.kind = kind;
        clickable.push(ch);
      }
    });
  }

  // --- HERO 3D HOLO-WORKSTATION (Flies PAST camera along +Z as you dive in!) ---
  const deskGroup = new THREE.Group();
  scene.add(deskGroup);

  deskGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.08, 1.8), glassMat));
  const edgeFront = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.025, 0.025), cyanMat);
  edgeFront.position.set(0, 0, 0.91);
  const edgeBack = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.025, 0.025), limeMat);
  edgeBack.position.set(0, 0, -0.91);
  deskGroup.add(edgeFront, edgeBack);

  const deskHoloRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.08, 0.012, 10, 96),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36 })
  );
  deskHoloRing.rotation.x = Math.PI / 2;
  deskHoloRing.position.y = -0.32;
  deskGroup.add(deskHoloRing);

  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-0.14, 0.04, -0.45);
  deskGroup.add(monitorGroup);

  const mNeck = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.06), chromeMat);
  mNeck.position.set(0, 0.26, -0.06);
  const mFrame = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.12, 0.055), armorMat);
  mFrame.position.set(0, 0.86, 0);
  const mGlowTop = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.02, 0.06), cyanMat);
  mGlowTop.position.set(0, 1.425, 0);
  const mGlowBot = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.02, 0.06), limeMat);
  mGlowBot.position.set(0, 0.295, 0);

  const monitorTex = createHoloMonitorTexture();
  const mScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.02), new THREE.MeshBasicMaterial({ map: monitorTex.tex }));
  mScreen.position.set(0, 0.86, 0.032);
  monitorGroup.add(mNeck, mFrame, mGlowTop, mGlowBot, mScreen);
  markClickable(monitorGroup, 'monitor');

  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.2, 0.06, 0.34);
  deskGroup.add(kbGroup);
  kbGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.045, 0.44), armorMat));
  const kbGlow = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.015, 0.46), cyanMat);
  kbGlow.position.y = -0.02;
  kbGroup.add(kbGlow);

  const keycaps = [];
  const kGeo = new THREE.BoxGeometry(0.078, 0.03, 0.078);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 10; c++) {
      const accent = (r === 0 && c === 0) || (r === 2 && c === 9);
      const km = new THREE.Mesh(kGeo, accent ? limeMat : armorMat);
      km.position.set((c - 4.5) * 0.105, 0.036, (r - 1) * 0.11);
      kbGroup.add(km);
      keycaps.push({ mesh: km, baseY: 0.036, phase: c * 0.65 + r * 1.2 });
    }
  }

  const lampGroup = new THREE.Group();
  lampGroup.position.set(1.36, 0.04, -0.5);
  lampGroup.rotation.y = -0.55;
  deskGroup.add(lampGroup);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.04, 20), armorMat);
  lBase.position.y = 0.02;
  const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.92, 10), chromeMat);
  lArm.position.set(0.04, 0.46, 0);
  lArm.rotation.z = 0.22;
  const lHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.09), armorMat);
  lHead.position.set(-0.22, 0.88, 0);
  const lStrip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.06), cyanMat);
  lStrip.position.set(-0.22, 0.855, 0);
  const deskLight = new THREE.PointLight(0x38bdf8, 3.2, 6.5);
  deskLight.position.set(-0.22, 0.78, 0.1);
  lampGroup.add(lBase, lArm, lHead, lStrip, deskLight);
  markClickable(lampGroup, 'lamp');

  // --- ROAMING 3D CYBER-CAT COMPANION ---
  const catRoot = new THREE.Group();
  scene.add(catRoot);
  const catBodyGroup = new THREE.Group();
  catRoot.add(catBodyGroup);

  const hoverPad = new THREE.Group();
  hoverPad.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.045, 24), armorMat));
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.016, 10, 48), cyanMat);
  padRing.rotation.x = Math.PI / 2;
  hoverPad.add(padRing);
  hoverPad.position.y = -0.04;
  catRoot.add(hoverPad);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 18), armorMat);
  torso.scale.set(1.22, 0.76, 0.92);
  torso.position.set(0, 0.22, 0);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.05), chromeMat);
  spine.position.set(0.02, 0.39, 0);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.02, 10, 28), cyanMat);
  collar.position.set(-0.2, 0.28, 0);
  collar.rotation.set(0.28, Math.PI / 2, 0);

  const headGroup = new THREE.Group();
  headGroup.position.set(-0.26, 0.34, 0);
  catBodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 18), armorMat);
  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.182, 0.182, 0.075, 20, 1, true, -Math.PI * 0.32, Math.PI * 0.64),
    limeMat
  );
  visor.rotation.y = -Math.PI / 2;
  visor.position.set(-0.01, 0.015, 0);

  const earGeo = new THREE.ConeGeometry(0.058, 0.14, 5);
  const earTipGeo = new THREE.ConeGeometry(0.024, 0.055, 5);
  const earL = new THREE.Mesh(earGeo, armorMat);
  earL.position.set(-0.02, 0.18, -0.095);
  earL.rotation.set(-0.22, 0, 0.12);
  const tipL = new THREE.Mesh(earTipGeo, cyanMat);
  tipL.position.y = 0.055;
  earL.add(tipL);
  const earR = new THREE.Mesh(earGeo, armorMat);
  earR.position.set(-0.02, 0.18, 0.095);
  earR.rotation.set(0.22, 0, 0.12);
  const tipR = new THREE.Mesh(earTipGeo, cyanMat);
  tipR.position.y = 0.055;
  earR.add(tipR);
  headGroup.add(head, visor, earL, earR);

  const legGeo = new THREE.CylinderGeometry(0.036, 0.03, 0.18, 10);
  const legs = [
    [-0.14, 0.09, -0.11], [-0.14, 0.09, 0.11],
    [0.14, 0.09, -0.11],  [0.14, 0.09, 0.11],
  ].map((pos, idx) => {
    const leg = new THREE.Mesh(legGeo, chromeMat);
    leg.position.set(...pos);
    leg.userData.phase = idx * Math.PI * 0.5;
    catBodyGroup.add(leg);
    return leg;
  });

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0.26, 0.24, 0);
  const tailShaft = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.026, 10, 20, Math.PI * 0.85), armorMat);
  tailShaft.rotation.z = 0.4;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), limeMat);
  tailTip.position.set(0.06, 0.16, 0);
  tailGroup.add(tailShaft, tailTip);
  catBodyGroup.add(torso, spine, collar, tailGroup);
  markClickable(catRoot, 'cat');

  const zTex = createZTexture();
  const zSprites = [];
  for (let i = 0; i < 3; i++) {
    const sm = new THREE.SpriteMaterial({ map: zTex, transparent: true, opacity: 0 });
    const sp = new THREE.Sprite(sm);
    sp.scale.set(0.14, 0.14, 1);
    catRoot.add(sp);
    zSprites.push({ sp, sm, off: i / 3 });
  }

  // =========================================================================
  // INTERACTIVE STATE, PHYSICS LAB, WAYPOINTS & TERMINAL SYNC
  // =========================================================================
  const tooltipEl = document.getElementById('world-tooltip');
  const bubbleEl = document.getElementById('cat-bubble');
  const epochEl = document.getElementById('cosmic-epoch');
  const readoutEl = document.getElementById('cosmic-readout');
  const metricEl = document.getElementById('cosmic-metric');
  const waypointBtns = [...document.querySelectorAll('[data-depth-jump]')];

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

  waypointBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const frac = parseFloat(btn.dataset.depthJump || '0');
      const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      window.scrollTo({ top: maxS * frac, behavior: 'smooth' });
    });
  });

  let gravity = 1.0;
  let mass = 1.0;
  let temp = 0.16;
  let pulse = 0;
  let supernovaBurst = 0;
  let catFlip = 0;
  let catHop = 0;
  let forceSleep = false;
  let lampLevel = 0;
  let camZoomBoost = 0;
  let hoveredProjectSide = 0;
  let isLightMode = false;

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
    warpUniforms.uColorA.value.setHex(colA);
    warpUniforms.uColorB.value.setHex(colB);
    tunnelRings.forEach((r, i) => r.mat.color.setHex(i % 2 === 0 ? colB : colA));
  }

  function triggerSupernova(scrollToEpoch = false) {
    supernovaBurst = 1.0;
    pulse = 1.0;
    showCatBubble('✦ SUPERNOVA DETONATION — 10⁴⁴ J');
    if (scrollToEpoch) {
      const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      window.scrollTo({ top: maxS * 0.62, behavior: 'smooth' });
    }
  }

  function triggerSingularity(scrollToEpoch = false) {
    pulse = 1.0;
    setGravity(Math.max(gravity, 1.8));
    showCatBubble('◉ EVENT HORIZON · LENSING ENGAGED');
    if (scrollToEpoch) {
      const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      window.scrollTo({ top: maxS * 0.80, behavior: 'smooth' });
    }
  }

  function triggerCatFlip() {
    forceSleep = false;
    catFlip = 1.0;
    pulse = 0.85;
    showCatBubble(CAT_QUIPS[quipIdx++ % CAT_QUIPS.length]);
  }

  function triggerCatPet() {
    forceSleep = false;
    catHop = 1.0;
    showCatBubble(CAT_QUIPS[quipIdx++ % CAT_QUIPS.length]);
  }

  function toggleLamp() {
    lampLevel = (lampLevel + 1) % 3;
    const levels = [
      { i: 3.2, c: 0x38bdf8, msg: 'Holo Lamp → Ice Cyan' },
      { i: 4.5, c: 0xa3ff53, msg: 'Holo Lamp → Acid Lime' },
      { i: 1.0, c: 0x38bdf8, msg: 'Holo Lamp → Stealth Dim' },
    ][lampLevel];
    deskLight.intensity = levels.i;
    deskLight.color.setHex(levels.c);
    showCatBubble(levels.msg);
  }

  gravSlider?.addEventListener('input', e => setGravity(parseFloat(e.target.value)));
  massSlider?.addEventListener('input', e => setMass(parseFloat(e.target.value)));
  tempSlider?.addEventListener('input', e => setTemp(parseFloat(e.target.value)));
  document.getElementById('ctrl-supernova')?.addEventListener('click', () => triggerSupernova(true));
  document.getElementById('ctrl-singularity')?.addEventListener('click', () => triggerSingularity(true));

  document.addEventListener('cyber-command', e => {
    const { action, value } = e.detail || {};
    if (action === 'pet') triggerCatPet();
    else if (action === 'flip') triggerCatFlip();
    else if (action === 'scan') { pulse = 1.0; showCatBubble('[SCAN] Perimeter secure · 0 vulns'); }
    else if (action === 'lamp') toggleLamp();
    else if (action === 'sleep') { forceSleep = true; showCatBubble('Low-power zero-G sleep... zzz'); }
    else if (action === 'supernova') triggerSupernova(true);
    else if (action === 'blackhole') triggerSingularity(true);
    else if (action === 'gravity') setGravity(Number(value));
    else if (action === 'mass') setMass(Number(value));
    else if (action === 'temp') {
      const map = { cyber: 0.16, plasma: 0.5, ember: 0.92 };
      setTemp(map[value] ?? 0.16);
      showCatBubble(`Spectrum shifted → ${String(value).toUpperCase()}`);
    }
  });

  document.querySelectorAll('.repo-card').forEach((card, i) => {
    card.addEventListener('pointerenter', () => {
      hoveredProjectSide = i % 2 === 0 ? -1 : 1;
      pulse = Math.max(pulse, 0.45);
    });
    card.addEventListener('pointerleave', () => { hoveredProjectSide = 0; });
  });

  function syncTheme() {
    isLightMode = document.body.classList.contains('professional-theme');
    cosmicUniforms.uLightMode.value = isLightMode ? 1.0 : 0.0;
    if (isLightMode) {
      hemi.intensity = 1.65;
      keyLight.intensity = 2.5;
      limeMat.color.setHex(0x16a34a);
      limeMat.emissive.setHex(0x16a34a);
      cyanMat.color.setHex(0x0284c7);
      cyanMat.emissive.setHex(0x0284c7);
      warpMat.blending = THREE.NormalBlending;
      warpUniforms.uOpacity.value = 0.36;
      tunnelRings.forEach(r => { r.mat.blending = THREE.NormalBlending; });
    } else {
      hemi.intensity = 1.15;
      keyLight.intensity = 2.3;
      limeMat.color.setHex(0xa3ff53);
      limeMat.emissive.setHex(0xa3ff53);
      cyanMat.color.setHex(0x38bdf8);
      cyanMat.emissive.setHex(0x38bdf8);
      warpMat.blending = THREE.AdditiveBlending;
      warpUniforms.uOpacity.value = 0.78;
      tunnelRings.forEach(r => { r.mat.blending = THREE.AdditiveBlending; });
    }
  }
  syncTheme();
  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let ptrX = 0;
  let ptrY = 0;

  function isInteractiveDOM(target) {
    return Boolean(target && target.closest && target.closest('a, button, input, textarea, dialog, .terminal-modal-box, .interactive-terminal, .cosmic-lab, .depth-rail'));
  }

  window.addEventListener('pointermove', e => {
    ptrX = (e.clientX / Math.max(1, innerWidth)) - 0.5;
    ptrY = (e.clientY / Math.max(1, innerHeight)) - 0.5;
    cosmicUniforms.uMouse.value.set(e.clientX / Math.max(1, innerWidth), 1 - e.clientY / Math.max(1, innerHeight));

    if (isInteractiveDOM(e.target)) {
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
          monitor: '>_ Click Holo-Monitor to open Event Horizon Shell',
          cat: 'Click Cyber-Cat for Zero-G Backflip',
          lamp: 'Click Holo-Lamp to switch lighting',
        };
        tooltipEl.textContent = labels[kind] || '';
        tooltipEl.style.left = `${Math.min(innerWidth - 270, e.clientX + 16)}px`;
        tooltipEl.style.top = `${Math.max(16, e.clientY - 38)}px`;
        tooltipEl.classList.add('is-visible');
      }
    } else {
      document.body.classList.remove('world-hover-pointer');
      if (tooltipEl) tooltipEl.classList.remove('is-visible');
    }
  }, { passive: true });

  window.addEventListener('click', e => {
    if (isInteractiveDOM(e.target)) return;
    ndc.set((e.clientX / Math.max(1, innerWidth)) * 2 - 1, -(e.clientY / Math.max(1, innerHeight)) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(clickable, false);
    if (!hits.length) return;
    const kind = hits[0].object.userData.kind;
    if (kind === 'monitor') {
      camZoomBoost = 1.0;
      document.dispatchEvent(new CustomEvent('open-terminal-modal'));
    } else if (kind === 'cat') {
      triggerCatFlip();
    } else if (kind === 'lamp') {
      toggleLamp();
    }
  });

  let scrollProgress = 0;
  let smoothScroll = 0;
  let smoothVelocity = 0;
  let lastEpochIdx = -1;

  function updateScroll() {
    const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxS));
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 769 ? 1.35 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(innerWidth, innerHeight, false);
    cosmicUniforms.uRes.value.set(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr));
    warpUniforms.uPixelRatio.value = dpr;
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
  const projPos = new THREE.Vector3();

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    if (!alive || document.hidden) {
      lastNow = now;
      return;
    }
    const dt = reduced.matches ? 0 : Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    elapsed += dt;

    const prev = smoothScroll;
    smoothScroll += (scrollProgress - smoothScroll) * Math.min(1, dt * 6.5 || 0.12);
    const instantVel = Math.abs(smoothScroll - prev) * 42;
    smoothVelocity += (instantVel - smoothVelocity) * Math.min(1, dt * 8 || 0.15);

    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.25);
    if (supernovaBurst > 0) supernovaBurst = Math.max(0, supernovaBurst - dt * 0.65);

    // Update Telemetry & Depth Waypoint Rail
    const epochIdx = COSMIC_EPOCHS.findIndex(ep => smoothScroll <= ep.max);
    if (epochIdx !== lastEpochIdx && epochIdx >= 0) {
      lastEpochIdx = epochIdx;
      if (epochEl) epochEl.textContent = COSMIC_EPOCHS[epochIdx].name;
      if (metricEl) metricEl.textContent = COSMIC_EPOCHS[epochIdx].metric;
      waypointBtns.forEach((b, i) => b.classList.toggle('is-active', i === epochIdx));
    }
    if (readoutEl) {
      const tempK = Math.round(4500 + (1 - temp) * 24000);
      readoutEl.textContent = `Z: -${(smoothScroll * 13.8).toFixed(2)} LY · ${tempK.toLocaleString()} K`;
    }

    // Continuous forward Z-axis flight coordinate driven directly by scroll!
    const flightZ = smoothScroll * 115.0 + elapsed * 1.85;

    cosmicUniforms.uTime.value = elapsed;
    cosmicUniforms.uPhase.value = smoothScroll;
    cosmicUniforms.uVelocity.value = smoothVelocity;
    cosmicUniforms.uGravity.value = gravity;
    cosmicUniforms.uMass.value = mass;
    cosmicUniforms.uTemp.value = temp;
    cosmicUniforms.uPulse.value = pulse;
    cosmicUniforms.uSupernovaBurst.value = supernovaBurst;

    warpUniforms.uFlightZ.value = flightZ;
    warpUniforms.uTime.value = elapsed;
    warpUniforms.uPhase.value = smoothScroll;
    warpUniforms.uVelocity.value = smoothVelocity;
    warpUniforms.uGravity.value = gravity;
    warpUniforms.uMass.value = mass;

    // 3D Cosmic Tunnel Rings rushing toward & around the camera!
    for (const r of tunnelRings) {
      const z = ((r.baseOffset + flightZ) % 72.0) - 62.0;
      r.mesh.position.z = z;
      r.mesh.rotation.z += dt * r.speed * (0.6 + gravity * 0.6);
      const scale = (1.0 + Math.max(0, (z + 10) * 0.03)) * (0.85 + mass * 0.2);
      r.mesh.scale.setScalar(scale);
      const nearFade = Math.max(0, Math.min(1, (z + 62) / 24)) * Math.max(0, Math.min(1, (9.5 - z) / 5.5));
      r.mat.opacity = nearFade * (isLightMode ? 0.14 : (0.14 + smoothVelocity * 0.18));
    }

    // Hero Open-Space Holo-Workstation flies PAST you along +Z as you dive into space!
    const compact = innerWidth < 900;
    const edgeX = compact ? 1.35 : Math.min(4.0, (innerWidth / innerHeight) * 2.15);
    const deskDive = smoothScroll * 18.0;
    const heroX = (compact ? 0.1 : Math.min(2.2, edgeX * 0.56)) + deskDive * 0.45;
    const heroY = (compact ? -1.4 : -0.38) + deskDive * 0.18;
    const heroZ = -0.3 + deskDive * 2.8;
    deskGroup.position.set(heroX, heroY + Math.sin(elapsed * 0.9) * 0.05, heroZ);
    deskGroup.rotation.y = -0.46 + ptrX * 0.22 + Math.sin(elapsed * 0.35) * 0.06;
    deskGroup.rotation.x = 0.2 + ptrY * 0.12;
    deskGroup.visible = heroZ < 9.5;

    if (deskGroup.visible && elapsed - lastScreenDraw > 0.14) {
      monitorTex.draw(elapsed, isLightMode);
      lastScreenDraw = elapsed;
    }
    if (deskGroup.visible) {
      for (const k of keycaps) {
        const w = Math.max(0, Math.sin(elapsed * 4.8 + k.phase));
        k.mesh.position.y = k.baseY - Math.pow(w, 8) * 0.015;
      }
      deskHoloRing.rotation.z = elapsed * 0.25;
    }

    // Roaming 3D Cyber-Cat Companion flying alongside you!
    const onDesk = smoothScroll < 0.08;
    const roamBlend = Math.max(0, Math.min(1, (smoothScroll - 0.04) / 0.09));
    let roamX = edgeX;
    if (!compact && smoothScroll > 0.36 && smoothScroll < 0.64) roamX = -edgeX;
    const roamY = Math.sin(smoothScroll * Math.PI * 3.5) * 0.8 - 0.3 + Math.sin(elapsed * 1.9) * 0.09;

    const targetX = (heroX + 0.92) * (1 - roamBlend) + roamX * roamBlend;
    const targetY = (heroY + 0.08) * (1 - roamBlend) + roamY * roamBlend;
    const targetZ = (heroZ + 0.45) * (1 - roamBlend) + 1.55 * roamBlend;

    catRoot.position.x += (targetX - catRoot.position.x) * Math.min(1, dt * 5.2 || 0.12);
    catRoot.position.y += (targetY - catRoot.position.y) * Math.min(1, dt * 5.2 || 0.12);
    catRoot.position.z += (targetZ - catRoot.position.z) * Math.min(1, dt * 5.2 || 0.12);

    const facingY = onDesk ? -0.9 : (catRoot.position.x > 0 ? 0.38 : Math.PI - 0.38);
    catRoot.rotation.y += (facingY - catRoot.rotation.y) * Math.min(1, dt * 6 || 0.12);
    // Subtle aerodynamic bank while flying fast!
    catRoot.rotation.z = (catRoot.position.x > 0 ? -1 : 1) * smoothVelocity * 0.18;

    hoverPad.visible = roamBlend > 0.05;
    hoverPad.scale.setScalar(roamBlend);
    padRing.rotation.z = elapsed * 1.8;

    const sleeping = (onDesk || smoothScroll > 0.9 || forceSleep) && catFlip <= 0.01 && catHop <= 0.01;
    const walkAmp = sleeping ? 0 : Math.min(1, 0.25 + smoothVelocity * 2.5);
    legs.forEach(leg => {
      leg.rotation.z = Math.sin(elapsed * 7.5 + leg.userData.phase) * 0.42 * walkAmp;
    });
    tailGroup.rotation.y = Math.sin(elapsed * (sleeping ? 1.5 : 4.2)) * 0.32;
    catBodyGroup.scale.y = sleeping ? 0.84 + Math.sin(elapsed * 1.6) * 0.04 : 1.0;

    const lookYaw = hoveredProjectSide !== 0 ? hoveredProjectSide * 0.45 : ptrX * 0.4;
    headGroup.rotation.y += (lookYaw - headGroup.rotation.y) * 0.1;
    headGroup.rotation.x += (-ptrY * 0.25 - headGroup.rotation.x) * 0.1;

    if (catFlip > 0.001) {
      catFlip = Math.max(0, catFlip - dt * 1.35);
      catBodyGroup.position.y = Math.sin(catFlip * Math.PI) * 0.65;
      catBodyGroup.rotation.z = (1 - catFlip) * Math.PI * 2;
    } else if (catHop > 0.001) {
      catHop = Math.max(0, catHop - dt * 2.1);
      catBodyGroup.position.y = Math.sin(catHop * Math.PI) * 0.32;
      catBodyGroup.rotation.z = 0;
    } else {
      catBodyGroup.position.y = 0;
      catBodyGroup.rotation.z = 0;
    }

    zSprites.forEach(z => {
      if (!sleeping) { z.sm.opacity = 0; return; }
      const cyc = (elapsed * 0.26 + z.off) % 1;
      z.sp.position.set(-0.3 + cyc * 0.25, 0.52 + cyc * 0.45, 0.05);
      z.sm.opacity = Math.sin(cyc * Math.PI) * 0.82;
    });

    if (bubbleEl && bubbleEl.classList.contains('is-visible')) {
      projPos.copy(catRoot.position).add(new THREE.Vector3(0, 0.72, 0)).project(camera);
      const sx = (projPos.x * 0.5 + 0.5) * innerWidth;
      const sy = (-projPos.y * 0.5 + 0.5) * innerHeight;
      bubbleEl.style.left = `${Math.max(110, Math.min(innerWidth - 110, sx))}px`;
      bubbleEl.style.top = `${Math.max(76, Math.min(innerHeight - 60, sy))}px`;
    }

    // Dynamic FOV warp & subtle camera banking when flying fast through space!
    if (camZoomBoost > 0) camZoomBoost = Math.max(0, camZoomBoost - dt * 1.8);
    const targetFov = 42 + smoothVelocity * 11.0;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * 0.15;
      camera.updateProjectionMatrix();
    }
    camera.position.z = 8.2 - camZoomBoost * 1.4;
    camera.position.x = ptrX * 0.42;
    camera.position.y = 0.45 - ptrY * 0.28;
    camera.lookAt(0, 0.05, -6);
    camera.rotation.z = -ptrX * 0.045;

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
    envRT.dispose();
    renderer.dispose();
  }, { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCyberWorld);
} else {
  initCyberWorld();
}
