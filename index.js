// Mobile navigation: keep visibility and accessibility state in sync.
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigation');
const mobileLayout = window.matchMedia('(max-width: 760px)');

if (menuToggle && navigation) {
  const setMenuOpen = (open) => {
    navigation.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  };

  menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) {
      setMenuOpen(false);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
  document.addEventListener('focusin', (event) => {
    if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) {
      setMenuOpen(false);
    }
  });
  mobileLayout.addEventListener('change', () => setMenuOpen(false));
}

// Pointer effects use their own properties so hover and entrance motion coexist.
const pointerMotion = window.matchMedia(
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
);
const terminal = document.querySelector('.terminal');
const cards = document.querySelectorAll('.skill-card');

cards.forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    if (!pointerMotion.matches) return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--spot-x');
    card.style.removeProperty('--spot-y');
  });
});

if (terminal) {
  const resetTilt = () => {
    terminal.style.removeProperty('--tilt-x');
    terminal.style.removeProperty('--tilt-y');
  };
  terminal.addEventListener('pointermove', (event) => {
    if (!pointerMotion.matches) return;
    const bounds = terminal.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    terminal.style.setProperty('--tilt-x', `${-y * 10}deg`);
    terminal.style.setProperty('--tilt-y', `${x * 10}deg`);
  });
  terminal.addEventListener('pointerleave', resetTilt);
  pointerMotion.addEventListener('change', resetTilt);
}

// Preserve the visible page controls alongside navigation and motion.
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
const localTime = document.getElementById('local-time');
if (localTime) {
  const updateTime = () => {
    localTime.textContent = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Stockholm', hour: '2-digit', minute: '2-digit'
    }).format(new Date()) + ' in Stockholm';
  };
  updateTime();
  setInterval(updateTime, 60000);
}
const copyEmail = document.getElementById('copy-email');
const copyStatus = document.getElementById('copy-status');
const emailLink = document.querySelector('.email-link');
if (copyEmail && copyStatus && emailLink) {
  copyEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(emailLink.href.replace(/^mailto:/, ''));
      copyStatus.textContent = 'Email address copied!';
      // v2: visa en bock en kort stund och töm sedan statusraden.
      copyEmail.classList.add('is-copied');
      clearTimeout(copyEmail.resetTimer);
      copyEmail.resetTimer = setTimeout(() => {
        copyEmail.classList.remove('is-copied');
        copyStatus.textContent = '';
      }, 2400);
    } catch {
      copyStatus.textContent = 'Please copy the email address from the link.';
    }
  });
}

/* ==========================================================================
   v2: animationer och interaktion
   ========================================================================== */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const motionOK = () => !reducedMotion.matches;

// Hero-rubriken: dela upp i ord som animeras in ett i taget.
const splitTitle = document.querySelector('h1[data-split]');
if (splitTitle) {
  let index = 0;
  const wrap = (node) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.style.setProperty('--i', index++);
    return span;
  };
  [...splitTitle.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = node.textContent.split(/(\s+)/);
      const fragment = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          fragment.append(' ');
        } else {
          const span = wrap();
          span.textContent = part;
          fragment.append(span);
        }
      });
      node.replaceWith(fragment);
    } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
      // <em> och punkten hålls hela så att textgradienten fungerar.
      const span = wrap();
      node.replaceWith(span);
      span.append(node);
    }
  });
  // Låt punkten sitta ihop med ordet före.
  splitTitle.querySelectorAll('.word > .accent').forEach((accent) => {
    const word = accent.parentElement;
    const previous = word.previousElementSibling;
    if (previous && previous.classList.contains('word') && word.previousSibling === previous) {
      previous.append(accent);
      word.remove();
    }
  });
  splitTitle.classList.add('is-split');
}

// Läsförlopp och header som gömmer sig vid skroll nedåt.
const progressBar = document.getElementById('reading-progress');
const header = document.querySelector('.header');
let lastScrollY = window.scrollY;
let scrollTicking = false;
const onScroll = () => {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar) progressBar.style.scale = `${max > 0 ? Math.min(y / max, 1) : 0} 1`;
  if (header) {
    header.classList.toggle('is-scrolled', y > 20);
    const menuOpen = navigation && navigation.classList.contains('open');
    const goingDown = y > lastScrollY + 4;
    const goingUp = y < lastScrollY - 4;
    if (goingDown && y > 300 && !menuOpen) header.classList.add('is-hidden');
    else if (goingUp || y < 300) header.classList.remove('is-hidden');
  }
  lastScrollY = y;
  scrollTicking = false;
};
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });
onScroll();
if (header) header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

// Menyn markerar sektionen som syns.
const sectionLinks = [...document.querySelectorAll('nav a[href^="#"]')];
const spyTargets = [document.getElementById('home')]
  .concat(sectionLinks.map((link) => document.querySelector(link.getAttribute('href'))))
  .filter(Boolean);
if ('IntersectionObserver' in window && spyTargets.length) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  spyTargets.forEach((target) => spy.observe(target));
}

// Textavkodning: tecken "rullar" innan den riktiga texten syns.
const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*';
const scramble = (element) => {
  if (!motionOK() || element.dataset.scrambled) return;
  element.dataset.scrambled = 'true';
  const finalText = element.textContent;
  element.setAttribute('aria-label', finalText.trim());
  const start = performance.now();
  const duration = 900;
  const frame = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const revealCount = Math.floor(progress * finalText.length);
    let output = '';
    for (let i = 0; i < finalText.length; i++) {
      const char = finalText[i];
      if (i < revealCount || /\s|\//.test(char)) output += char;
      else output += glyphs[Math.floor(Math.random() * glyphs.length)];
    }
    element.textContent = output;
    if (progress < 1) requestAnimationFrame(frame);
    else element.textContent = finalText;
  };
  requestAnimationFrame(frame);
};

// Skrollavslöjanden med liten fördröjning mellan element som syns samtidigt.
const revealItems = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && revealItems.length) {
  document.documentElement.classList.add('reveal-ready');
  const revealer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting);
    visible.forEach((entry, i) => {
      const el = entry.target;
      el.style.setProperty('--reveal-delay', `${i * 110}ms`);
      el.classList.add('is-visible');
      el.querySelectorAll('[data-scramble]').forEach(scramble);
      if (el.matches('[data-scramble]')) scramble(el);
      revealer.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach((item) => revealer.observe(item));
}

// Teknikbandet blir ett oändligt rullande band.
const techStrip = document.querySelector('.tech-strip');
if (techStrip) {
  const inner = techStrip.querySelector('.wrap');
  const items = [...inner.children].filter((el) => !el.classList.contains('strip-plus'));
  const group = document.createElement('div');
  group.className = 'tech-group';
  items.forEach((item) => group.append(item));
  const clone = group.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  inner.textContent = '';
  inner.classList.add('tech-track');
  inner.append(group, clone);
}

// Magnetiska knappar.
document.querySelectorAll('[data-magnetic]').forEach((el) => {
  el.addEventListener('pointermove', (event) => {
    if (!pointerMotion.matches) return;
    const b = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${(event.clientX - b.left - b.width / 2) * 0.25}px`);
    el.style.setProperty('--my', `${(event.clientY - b.top - b.height / 2) * 0.35}px`);
  });
  el.addEventListener('pointerleave', () => {
    el.style.removeProperty('--mx');
    el.style.removeProperty('--my');
  });
});

// Kunskapskorten lutar sig mot pekaren.
document.querySelectorAll('[data-tilt]').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    if (!pointerMotion.matches) return;
    const b = card.getBoundingClientRect();
    const x = (event.clientX - b.left) / b.width - 0.5;
    const y = (event.clientY - b.top) / b.height - 0.5;
    card.style.setProperty('--rx', `${-y * 7}deg`);
    card.style.setProperty('--ry', `${x * 7}deg`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--rx');
    card.style.removeProperty('--ry');
  });
});

// Projektkortet får samma spotlight som kunskapskorten.
const projectCard = document.querySelector('.project-card');
if (projectCard) {
  projectCard.addEventListener('pointermove', (event) => {
    if (!pointerMotion.matches) return;
    const b = projectCard.getBoundingClientRect();
    projectCard.style.setProperty('--spot-x', `${event.clientX - b.left}px`);
    projectCard.style.setProperty('--spot-y', `${event.clientY - b.top}px`);
  });
}

// Hero-illustrationen: taggarna rör sig med pekaren (parallax).
const heroArt = document.querySelector('.hero-art');
const hero = document.querySelector('.hero');
if (heroArt && hero) {
  hero.addEventListener('pointermove', (event) => {
    if (!pointerMotion.matches) return;
    const b = hero.getBoundingClientRect();
    heroArt.style.setProperty('--px', ((event.clientX - b.left) / b.width - 0.5).toFixed(3));
    heroArt.style.setProperty('--py', ((event.clientY - b.top) / b.height - 0.5).toFixed(3));
  });
  hero.addEventListener('pointerleave', () => {
    heroArt.style.setProperty('--px', 0);
    heroArt.style.setProperty('--py', 0);
  });
}

// Mjukt ljus som följer muspekaren.
const glow = document.querySelector('.cursor-glow');
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 3, active: false };
if (glow) {
  let gx = pointer.x;
  let gy = pointer.y;
  let glowRunning = false;
  const glowFrame = () => {
    gx += (pointer.x - gx) * 0.12;
    gy += (pointer.y - gy) * 0.12;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    if (Math.abs(pointer.x - gx) > 0.5 || Math.abs(pointer.y - gy) > 0.5) {
      requestAnimationFrame(glowFrame);
    } else {
      glowRunning = false;
    }
  };
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !motionOK()) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    glow.classList.add('is-active');
    if (!glowRunning) {
      glowRunning = true;
      requestAnimationFrame(glowFrame);
    }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.active = false;
    glow.classList.remove('is-active');
  });
}

// Bakgrund: lugnt nätverk av ljuspunkter som reagerar på muspekaren.
const canvas = document.getElementById('ambient-canvas');
if (canvas && canvas.getContext) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(Math.round((width * height) / 16000), 85);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.4 + 0.4,
    }));
  };

  const linkDistance = 130;
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -20) p.x = width + 20;
      if (p.x > width + 20) p.x = -20;
      if (p.y < -20) p.y = height + 20;
      if (p.y > height + 20) p.y = -20;

      // Pekaren drar svagt till sig närliggande punkter.
      if (pointer.active) {
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 180 && dist > 1) {
          p.x += (dx / dist) * 0.35;
          p.y += (dy / dist) * 0.35;
        }
      }

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < linkDistance * linkDistance) {
          const alpha = (1 - Math.sqrt(d2) / linkDistance) * 0.22;
          ctx.strokeStyle = `rgba(197, 232, 154, ${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(197, 232, 154, 0.55)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    rafId = requestAnimationFrame(draw);
  };

  const start = () => {
    if (rafId || !motionOK() || document.hidden) return;
    rafId = requestAnimationFrame(draw);
  };
  const stop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  };

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      stop();
      ctx.clearRect(0, 0, width, height);
    } else {
      start();
    }
  });
  resize();
  start();
}

// En liten hälsning till nyfikna utvecklare som öppnar konsolen.
console.log(
  '%cHi, curious one! 👋%c\nLike what you see? The source is on GitHub: https://github.com/Ake-Gauffin',
  'color:#c5e89a;font:600 16px DM Sans, sans-serif',
  'color:#abb5aa;font:13px DM Sans, sans-serif'
);

// Projektkorten: spotlight som följer pekaren (lutningen sköts av [data-tilt] ovan).
document.querySelectorAll('.app-card').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    if (!pointerMotion.matches) return;
    const b = card.getBoundingClientRect();
    card.style.setProperty('--spot-x', `${event.clientX - b.left}px`);
    card.style.setProperty('--spot-y', `${event.clientY - b.top}px`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--spot-x');
    card.style.removeProperty('--spot-y');
  });
});

// Escape room-kortet: hänglåsets klocka räknar ner.
const lockCode = document.querySelector('.lock-body .code');
if (lockCode && !reducedMotion.matches) {
  let left = 60 * 60 - 1;
  setInterval(() => {
    if (document.hidden) return;
    left = left > 0 ? left - 1 : 60 * 60 - 1;
    const m = String(Math.floor(left / 60)).padStart(2, '0');
    const s = String(left % 60).padStart(2, '0');
    lockCode.textContent = `${m}:${s}`;
  }, 1000);
}
