import * as THREE from './vendor/three.module.js';

/**
 * First-Person 3D Spaceship Interior & Cosmic Dome Museum Engine
 *
 * Gives every subpage its own interconnected deck inside the spacecraft:
 *   - data-deck="museum"      (certs.html)    : Deck 04 · Cosmic Observatory Dome Museum with 5 3D floating certificate pedestals
 *   - data-deck="observatory" (about.html)    : Deck 02 · Observation Deck & Holographic Astrolabe
 *   - data-deck="forge"       (projects.html) : Deck 03 · Engineering Bay & Plasma Reactor Forge
 *   - data-deck="airlock"     (contact.html)  : Deck 05 · Comms Airlock & Relativistic Wormhole Portal
 *
 * Native scrolling walks the first-person camera smoothly down the spaceship deck
 * with natural walking stride head-bob, glass-dome cosmic sky overhead, and full Light/Dark theme sync.
 */

function createDeckEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x04080e);
  const panels = [
    { pos: [0, 6, 0], rot: [Math.PI / 2, 0, 0], scale: [12, 6, 1], color: 0xd9f4ff },
    { pos: [-6, 2, 0], rot: [0, Math.PI / 2, 0], scale: [10, 4, 1], color: 0x38bdf8 },
    { pos: [6, 2, 0], rot: [0, -Math.PI / 2, 0], scale: [10, 4, 1], color: 0xa3ff53 },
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

function initSpaceshipDeck() {
  const canvas = document.getElementById('spaceship-canvas');
  if (!canvas) return;
  const deck = canvas.dataset.deck || 'observatory';

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return;
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const fogColorDark = new THREE.Color(0x02050a);
  const fogColorLight = new THREE.Color(0xedf4f8);
  scene.fog = new THREE.FogExp2(fogColorDark.getHex(), 0.022);

  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 120);
  camera.position.set(0, 1.68, 2.5);

  const envRT = createDeckEnv(renderer);
  scene.environment = envRT.texture;

  // Lighting
  const hemi = new THREE.HemisphereLight(0xdaf3ff, 0x060d14, 1.0);
  scene.add(hemi);
  const headLamp = new THREE.PointLight(0x38bdf8, 3.2, 22);
  headLamp.position.set(0, 2.4, 1.5);
  scene.add(headLamp);
  const accentLamp = new THREE.PointLight(0xa3ff53, 2.2, 28);
  accentLamp.position.set(0, 3.2, -18);
  scene.add(accentLamp);

  // Shared Architectural Ship Materials
  const hullMat = new THREE.MeshPhysicalMaterial({
    color: 0x101922,
    metalness: 0.88,
    roughness: 0.28,
    clearcoat: 0.85,
  });
  const floorMat = new THREE.MeshPhysicalMaterial({
    color: 0x080f16,
    metalness: 0.78,
    roughness: 0.22,
    clearcoat: 0.9,
  });
  const glassDomeMat = new THREE.MeshPhysicalMaterial({
    color: 0x15354a,
    metalness: 0.1,
    roughness: 0.08,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.55,
    roughness: 0.2,
  });
  const limeMat = new THREE.MeshStandardMaterial({
    color: 0xa3ff53,
    emissive: 0xa3ff53,
    emissiveIntensity: 1.65,
    roughness: 0.2,
  });
  const warmMat = new THREE.MeshStandardMaterial({
    color: 0xffae5c,
    emissive: 0xf07124,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });

  // =========================================================================
  // 1. DEEP SPACE STARFIELD OUTSIDE THE GLASS OBSERVATORY DOME
  // =========================================================================
  const starCount = innerWidth < 769 ? 700 : 1800;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const cCyan = new THREE.Color(0x38bdf8);
  const cLime = new THREE.Color(0xa3ff53);
  const cWhite = new THREE.Color(0xf8fafc);

  for (let i = 0; i < starCount; i++) {
    const r = 14 + Math.random() * 55;
    const theta = Math.random() * Math.PI * 2;
    const z = -Math.random() * 90 + 10;
    starPos[i * 3] = Math.cos(theta) * r;
    starPos[i * 3 + 1] = Math.abs(Math.sin(theta)) * r * 0.7 + 1.5;
    starPos[i * 3 + 2] = z;

    const pick = i % 5 === 0 ? cLime : i % 3 === 0 ? cCyan : cWhite;
    starCol[i * 3] = pick.r;
    starCol[i * 3 + 1] = pick.g;
    starCol[i * 3 + 2] = pick.b;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.16,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const skyStars = new THREE.Points(starGeo, starMat);
  scene.add(skyStars);

  // =========================================================================
  // 2. SPACESHIP INTERIOR WALKWAY & GEODESIC OBSERVATORY DOME CORRIDOR
  // =========================================================================
  const corridorLength = deck === 'museum' ? 56 : 44;
  const shipGroup = new THREE.Group();
  scene.add(shipGroup);

  // Brushed metallic deck floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.6, corridorLength + 18), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -corridorLength * 0.45);
  shipGroup.add(floor);

  // Subtle floor grid seams
  const floorGrid = new THREE.GridHelper(corridorLength + 16, 40, 0x38bdf8, 0x0f2534);
  floorGrid.position.set(0, 0.015, -corridorLength * 0.45);
  floorGrid.material.transparent = true;
  floorGrid.material.opacity = 0.22;
  shipGroup.add(floorGrid);

  // Recessed glowing runway guide rails along left & right edges of walkway
  const railGeo = new THREE.BoxGeometry(0.055, 0.03, corridorLength + 14);
  const railL = new THREE.Mesh(railGeo, cyanMat);
  railL.position.set(-2.15, 0.02, -corridorLength * 0.45);
  const railR = new THREE.Mesh(railGeo, cyanMat);
  railR.position.set(2.15, 0.02, -corridorLength * 0.45);
  shipGroup.add(railL, railR);

  // Side low guard curbs (armored hull edges)
  const curbGeo = new THREE.BoxGeometry(0.45, 0.32, corridorLength + 14);
  const curbL = new THREE.Mesh(curbGeo, hullMat);
  curbL.position.set(-3.65, 0.16, -corridorLength * 0.45);
  const curbR = new THREE.Mesh(curbGeo, hullMat);
  curbR.position.set(3.65, 0.16, -corridorLength * 0.45);
  shipGroup.add(curbL, curbR);

  // Translucent curved geodesic glass dome vault arching overhead
  const domeShell = new THREE.Mesh(
    new THREE.CylinderGeometry(4.65, 4.65, corridorLength + 14, 24, 1, true, -Math.PI / 2, Math.PI),
    glassDomeMat
  );
  domeShell.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  domeShell.position.set(0, 0.35, -corridorLength * 0.45);
  shipGroup.add(domeShell);

  // Curved Geodesic Observatory Ribs arching overhead every 4.2m
  const ribSpacing = 4.2;
  const ribCount = Math.floor(corridorLength / ribSpacing) + 2;
  const ribGeo = new THREE.TorusGeometry(4.62, deck === 'airlock' ? 0.14 : 0.075, 10, 48, Math.PI);
  const lightRibGeo = new THREE.TorusGeometry(4.53, 0.018, 8, 48, Math.PI);
  for (let i = 0; i < ribCount; i++) {
    const z = 4 - i * ribSpacing;
    const rib = new THREE.Mesh(ribGeo, hullMat);
    rib.position.set(0, 0.35, z);
    shipGroup.add(rib);

    const glow = new THREE.Mesh(lightRibGeo, i % 2 === 0 ? cyanMat : limeMat);
    glow.position.set(0, 0.35, z);
    shipGroup.add(glow);
  }

  // Longitudinal geodesic ceiling stringers
  const stringerGeo = new THREE.BoxGeometry(0.045, 0.045, corridorLength + 14);
  [0.22, 0.4, 0.6, 0.78].forEach(frac => {
    const angle = frac * Math.PI;
    const s = new THREE.Mesh(stringerGeo, hullMat);
    s.position.set(Math.cos(angle) * 4.58, 0.35 + Math.sin(angle) * 4.58, -corridorLength * 0.45);
    shipGroup.add(s);
  });

  // =========================================================================
  // 3. DECK-SPECIFIC 3D LANDMARKS & EXHIBITS
  // =========================================================================
  const animatedObjects = [];
  const museumPedestals = [];
  let portalEnergyBoost = 0;

  if (deck === 'museum') {
    // 5 Illuminated 3D Certificate Exhibit Pedestals down the Cosmic Dome Corridor!
    const shapes = [
      new THREE.IcosahedronGeometry(0.46, 0),
      new THREE.OctahedronGeometry(0.48, 0),
      new THREE.TorusKnotGeometry(0.32, 0.1, 64, 12),
      new THREE.DodecahedronGeometry(0.46, 0),
      new THREE.TorusGeometry(0.38, 0.12, 14, 40),
    ];
    const mats = [limeMat, cyanMat, limeMat, cyanMat, warmMat];

    for (let i = 0; i < 5; i++) {
      const z = -7.5 - i * 8.5;
      const x = i % 2 === 0 ? -1.45 : 1.45;
      const group = new THREE.Group();
      group.position.set(x, 0, z);

      // Sleek obsidian pedestal plinth
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 1.05, 8), hullMat);
      plinth.position.y = 0.525;
      // Glowing floor halo ring
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.025, 10, 48), mats[i]);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = 0.04;
      // Top holographic emitter ring
      const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.02, 10, 40), mats[i]);
      topRing.rotation.x = Math.PI / 2;
      topRing.position.y = 1.06;
      // Vertical soft holographic projection beam
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.52, 1.75, 24, 1, true),
        new THREE.MeshBasicMaterial({
          color: mats[i].color,
          transparent: true,
          opacity: 0.11,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      beam.position.y = 1.94;

      // Floating 3D sculpted exhibit artifact + wireframe halo
      const artifact = new THREE.Mesh(
        shapes[i],
        new THREE.MeshPhysicalMaterial({
          color: 0x162836,
          emissive: mats[i].color,
          emissiveIntensity: 0.55,
          metalness: 0.9,
          roughness: 0.14,
          clearcoat: 1.0,
        })
      );
      artifact.position.y = 1.98;

      const wire = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.72, 1),
        new THREE.MeshBasicMaterial({ color: mats[i].color, wireframe: true, transparent: true, opacity: 0.22 })
      );
      wire.position.y = 1.98;

      group.add(plinth, baseRing, topRing, beam, artifact, wire);
      artifact.userData.exhibitIndex = i;
      wire.userData.exhibitIndex = i;
      plinth.userData.exhibitIndex = i;
      scene.add(group);
      museumPedestals.push({ group, artifact, wire, beam, z, x, idx: i });
    }
  } else if (deck === 'observatory') {
    // Deck 02 (About): Grand Holographic Astrolabe suspended beyond the panoramic bow
    const astro = new THREE.Group();
    astro.position.set(0, 2.4, -26);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 2), new THREE.MeshPhysicalMaterial({
      color: 0x0d1f2d, emissive: 0x38bdf8, emissiveIntensity: 0.45, metalness: 0.92, roughness: 0.14, clearcoat: 1
    }));
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.04, 14, 72), cyanMat);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.03, 14, 72), limeMat);
    r2.rotation.x = Math.PI / 3;
    const r3 = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.02, 12, 80), hullMat);
    r3.rotation.y = Math.PI / 4;
    astro.add(core, r1, r2, r3);
    scene.add(astro);
    animatedObjects.push((t) => {
      core.rotation.y = t * 0.35;
      r1.rotation.set(t * 0.4, t * 0.25, 0);
      r2.rotation.set(Math.PI / 3 + t * 0.2, -t * 0.45, 0);
      r3.rotation.z = t * 0.18;
    });
  } else if (deck === 'forge') {
    // Deck 03 (Projects): Pulsing Plasma Reactor Core at end of Engineering Bay
    const reactor = new THREE.Group();
    reactor.position.set(0, 2.2, -28);
    const plasma = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 3), new THREE.MeshStandardMaterial({
      color: 0xa3ff53, emissive: 0xa3ff53, emissiveIntensity: 1.5, wireframe: false, roughness: 0.15
    }));
    const cage = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 1), new THREE.MeshBasicMaterial({
      color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.45
    }));
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.06, 14, 72), hullMat);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.03, 12, 72), cyanMat);
    reactor.add(plasma, cage, ringA, ringB);
    scene.add(reactor);
    animatedObjects.push((t) => {
      plasma.rotation.set(t * 0.4, t * 0.6, 0);
      plasma.scale.setScalar(1 + Math.sin(t * 2.8) * 0.06);
      cage.rotation.set(-t * 0.35, t * 0.45, 0);
      ringA.rotation.x = t * 0.5;
      ringB.rotation.y = -t * 0.7;
    });
  } else if (deck === 'airlock') {
    // Deck 05 (Contact): Swirling Relativistic Wormhole Comms Portal
    const portal = new THREE.Group();
    portal.position.set(0, 2.1, -24);
    const voidSphere = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 24), new THREE.MeshBasicMaterial({ color: 0x010306 }));
    const rings = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(1.35 + i * 0.42, 0.028 - i * 0.002, 12, 72),
        i % 2 === 0 ? cyanMat : limeMat
      );
      portal.add(m);
      rings.push(m);
    }
    portal.add(voidSphere);
    scene.add(portal);
    animatedObjects.push((t) => {
      const boost = 1 + portalEnergyBoost * 2.5;
      rings.forEach((r, idx) => {
        r.rotation.z = t * (0.45 + idx * 0.14) * (idx % 2 === 0 ? 1 : -1) * boost;
        r.rotation.x = Math.sin(t * 0.6 + idx) * 0.32;
      });
    });

    // Hovering contact cards pulses the wormhole!
    document.querySelectorAll('.info-block, .contact-link').forEach(el => {
      el.addEventListener('pointerenter', () => { portalEnergyBoost = 1.0; });
    });
  }

  // =========================================================================
  // 4. SCROLL-DRIVEN FIRST-PERSON WALKING + MUSEUM EXHIBIT SYNC
  // =========================================================================
  const deckDistEl = document.getElementById('deck-distance');
  const exhibitBtns = [...document.querySelectorAll('[data-exhibit-jump]')];
  const certCards = [...document.querySelectorAll('.museum-exhibit')];

  let currentExhibit = 0;
  function jumpToExhibit(idx) {
    currentExhibit = (idx + certCards.length) % certCards.length;
    certCards[currentExhibit]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  exhibitBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      jumpToExhibit(Number(btn.dataset.exhibitJump || 0));
    });
  });

  // Click any 3D glowing museum pedestal directly to walk up to it!
  if (deck === 'museum' && museumPedestals.length) {
    const raycaster = new THREE.Raycaster();
    const clickNdc = new THREE.Vector2();
    const hitMeshes = museumPedestals.flatMap(p => [p.artifact, p.wire]);

    window.addEventListener('click', e => {
      if (e.target.closest('a, button, input, .museum-exhibit, .terminal-window')) return;
      clickNdc.set((e.clientX / Math.max(1, innerWidth)) * 2 - 1, -(e.clientY / Math.max(1, innerHeight)) * 2 + 1);
      raycaster.setFromCamera(clickNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length && typeof hits[0].object.userData.exhibitIndex === 'number') {
        jumpToExhibit(hits[0].object.userData.exhibitIndex);
      }
    });

    // Keyboard ← / → stepping inside the Cosmic Dome Museum
    document.addEventListener('keydown', e => {
      if (e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') jumpToExhibit(currentExhibit + 1);
      else if (e.key === 'ArrowLeft') jumpToExhibit(currentExhibit - 1);
    });
  }

  let scrollP = 0;
  let smoothP = 0;
  let walkSpeed = 0;
  let ptrX = 0;
  let ptrY = 0;

  function onScroll() {
    const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    scrollP = Math.max(0, Math.min(1, window.scrollY / maxS));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  window.addEventListener('pointermove', e => {
    ptrX = (e.clientX / Math.max(1, innerWidth)) - 0.5;
    ptrY = (e.clientY / Math.max(1, innerHeight)) - 0.5;
  }, { passive: true });

  // Theme Sync
  function syncTheme() {
    const light = document.body.classList.contains('professional-theme');
    scene.fog.color.copy(light ? fogColorLight : fogColorDark);
    if (light) {
      hemi.intensity = 1.7;
      hullMat.color.setHex(0xcbd9e4);
      floorMat.color.setHex(0xdfe9f0);
      glassDomeMat.opacity = 0.07;
      cyanMat.color.setHex(0x0284c7);
      cyanMat.emissive.setHex(0x0284c7);
      limeMat.color.setHex(0x15803d);
      limeMat.emissive.setHex(0x15803d);
      starMat.opacity = 0.25;
      starMat.blending = THREE.NormalBlending;
    } else {
      hemi.intensity = 1.0;
      hullMat.color.setHex(0x101922);
      floorMat.color.setHex(0x080f16);
      glassDomeMat.opacity = 0.12;
      cyanMat.color.setHex(0x38bdf8);
      cyanMat.emissive.setHex(0x38bdf8);
      limeMat.color.setHex(0xa3ff53);
      limeMat.emissive.setHex(0xa3ff53);
      starMat.opacity = 0.85;
      starMat.blending = THREE.AdditiveBlending;
    }
  }
  syncTheme();
  const themeObs = new MutationObserver(syncTheme);
  themeObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 769 ? 1.4 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  let lastNow = performance.now();
  let alive = true;
  let rafId = 0;

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    if (!alive || document.hidden) {
      lastNow = now;
      return;
    }
    const dt = reduced.matches ? 0 : Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    elapsed += dt;

    const prevP = smoothP;
    smoothP += (scrollP - smoothP) * Math.min(1, dt * 6.0 || 0.12);
    walkSpeed += (Math.abs(smoothP - prevP) * 55 - walkSpeed) * 0.12;
    if (portalEnergyBoost > 0) portalEnergyBoost = Math.max(0, portalEnergyBoost - dt * 1.4);

    // First-person walking distance down the spaceship corridor!
    const maxWalk = deck === 'museum' ? 39.0 : 18.0;
    const walkZ = 2.5 - smoothP * maxWalk;

    // Subtle natural walking stride head-bob + sway
    const stepAmp = reduced.matches ? 0 : Math.min(1, 0.18 + walkSpeed * 1.8);
    const headBobY = Math.sin(walkZ * 2.1) * 0.055 * stepAmp;
    const headSwayX = Math.cos(walkZ * 1.05) * 0.04 * stepAmp;

    camera.position.set(headSwayX + ptrX * 0.55, 1.68 + headBobY - ptrY * 0.28, walkZ);
    camera.lookAt(ptrX * 1.4, 1.62 - ptrY * 0.85, walkZ - 12);
    headLamp.position.set(camera.position.x, 2.4, walkZ - 1.5);

    if (deckDistEl) {
      deckDistEl.textContent = `CORRIDOR Z: ${(smoothP * maxWalk).toFixed(1)}m`;
    }

    // Museum exhibits animation & active waypoint sync
    if (deck === 'museum' && museumPedestals.length) {
      const activeIdx = Math.min(4, Math.floor(smoothP * 5));
      currentExhibit = activeIdx;
      exhibitBtns.forEach((b, i) => b.classList.toggle('is-active', i === activeIdx));
      museumPedestals.forEach((ped, idx) => {
        ped.artifact.rotation.y = elapsed * 0.65 + idx;
        ped.artifact.rotation.x = Math.sin(elapsed * 0.7 + idx) * 0.35;
        ped.artifact.position.y = 1.98 + Math.sin(elapsed * 1.6 + idx) * 0.09;
        ped.wire.rotation.y = -elapsed * 0.4;
        ped.wire.position.y = ped.artifact.position.y;
        ped.beam.material.opacity = idx === activeIdx ? 0.2 : 0.08;
      });
    }

    // Run deck-specific landmark animations
    animatedObjects.forEach(fn => fn(elapsed));

    skyStars.rotation.z = elapsed * 0.012;

    renderer.render(scene, camera);
  }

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
    themeObs.disconnect();
    envRT.dispose();
    renderer.dispose();
  }, { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSpaceshipDeck);
} else {
  initSpaceshipDeck();
}
