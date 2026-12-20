'use strict';

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('terminal-input')?.setAttribute('aria-label', 'Terminal command');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  // 1. Spotlight glow + subtle 3D Holographic Card Tilt (preserve-3d depth layers)
  const spotCards = document.querySelectorAll(
    '.about-story, .pillar-card, .edu-strip, .repo-card, .stack-card, .project-card, .credential-tile, .museum-exhibit, .terminal-window:not(.projects-window), .contact-banner, .tech-skill-box'
  );
  const tiltCards = new Set(
    document.querySelectorAll('.repo-card, .pillar-card, .stack-card, .credential-tile, .museum-exhibit, .project-card')
  );

  spotCards.forEach(card => {
    card.classList.add('spotlight-card');
    const allowTilt = tiltCards.has(card);
    if (allowTilt) card.classList.add('holo-tilt-card');

    card.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty('--spot-x', `${x}px`);
      card.style.setProperty('--spot-y', `${y}px`);

      if (allowTilt && finePointer.matches && !reduced.matches) {
        const nx = x / Math.max(1, r.width) - 0.5;
        const ny = y / Math.max(1, r.height) - 0.5;
        card.style.setProperty('--tilt-y', `${(nx * 10).toFixed(2)}deg`);
        card.style.setProperty('--tilt-x', `${(-ny * 8).toFixed(2)}deg`);
      }
    }, { passive: true });

    if (allowTilt) {
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
        if (card.classList.contains('museum-exhibit')) schedule();
      }, { passive: true });
    }
  });

  // 2. 3D Z-Depth Fly-Through Engine across Home & Spaceship Decks
  const depthItems = [...document.querySelectorAll('main > section, .museum-exhibit')];
  if (!depthItems.length) return;

  let rafId = 0;

  function updateDepthFlythrough() {
    rafId = 0;
    if (reduced.matches) {
      depthItems.forEach(el => {
        el.style.transform = '';
        el.style.opacity = '';
        el.style.filter = '';
        el.classList.remove('cosmic-in-focus');
      });
      return;
    }

    const vh = window.innerHeight || 1;
    const isMobile = window.innerWidth < 769;
    const rects = depthItems.map(el => el.getBoundingClientRect());

    depthItems.forEach((el, idx) => {
      const r = rects[idx];
      const center = r.top + r.height * 0.5;
      const norm = (center - vh * 0.5) / (vh * 0.72);

      // Keep top hero/intro crisp at scrollY = 0
      if (idx === 0 && window.scrollY < 40) {
        el.style.transform = 'perspective(1200px) translate3d(0, 0, 0) scale(1)';
        el.style.opacity = '1';
        el.style.filter = 'none';
        el.classList.add('cosmic-in-focus');
        return;
      }

      if (el.contains(document.activeElement)) {
        el.style.transform = 'perspective(1200px) translate3d(0, 0, 0) scale(1)';
        el.style.opacity = '1';
        el.style.filter = 'none';
        el.classList.add('cosmic-in-focus');
        return;
      }

      const absN = Math.abs(norm);
      el.classList.toggle('cosmic-in-focus', absN < 0.44);

      let scale = 1;
      let ty = 0;
      let rotX = 0;
      let opacity = 1;
      let blur = 0;

      if (norm > 0.34) {
        const t = Math.min(1, (norm - 0.34) / 0.85);
        const ease = t * t;
        scale = 1 - ease * (isMobile ? 0.09 : 0.16);
        ty = ease * (isMobile ? 18 : 34);
        rotX = ease * (isMobile ? 2.5 : 6.5);
        opacity = Math.max(0.2, 1 - ease * 0.8);
        blur = isMobile ? 0 : ease * 2.2;
      } else if (norm < -0.46) {
        const t = Math.min(1, (-norm - 0.46) / 0.75);
        const ease = t * t;
        scale = 1 + ease * (isMobile ? 0.04 : 0.08);
        ty = -ease * (isMobile ? 10 : 22);
        rotX = -ease * (isMobile ? 2 : 4.5);
        opacity = Math.max(0.18, 1 - ease * 0.82);
        blur = isMobile ? 0 : ease * 2.0;
      }

      // Skip overwriting tilt transform on standalone .museum-exhibit when hovering
      if (el.classList.contains('museum-exhibit') && el.matches(':hover')) {
        el.style.opacity = '1';
        el.style.filter = 'none';
        return;
      }

      el.style.transform = `perspective(1200px) translate3d(0, ${ty.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';
    });
  }

  function schedule() {
    if (!rafId) rafId = requestAnimationFrame(updateDepthFlythrough);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  document.addEventListener('focusin', schedule, { passive: true });
  reduced.addEventListener('change', schedule);
  updateDepthFlythrough();
});
