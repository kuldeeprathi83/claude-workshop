'use strict';

/* ── 1. Nav scroll effect ── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });
nav.classList.toggle('scrolled', window.scrollY > 30);

/* ── 2. Mobile nav ── */
const toggle = document.getElementById('navToggle');
const links  = document.getElementById('navLinks');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.classList.toggle('open', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  links.classList.remove('open');
  toggle.classList.remove('open');
}));

/* ── 3. Hero canvas — animated particle grid ── */
(function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  const ACCENT   = '212,98,58';
  const BLUE     = '74,106,165';
  const PARTICLE_COUNT = 55;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    buildParticles();
  }

  function buildParticles() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r:  1.5 + Math.random() * 2,
      color: Math.random() > 0.6 ? ACCENT : BLUE,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Radial glow
    const grad = ctx.createRadialGradient(W * 0.75, H * 0.3, 0, W * 0.75, H * 0.3, W * 0.55);
    grad.addColorStop(0,   'rgba(212,98,58,0.07)');
    grad.addColorStop(0.5, 'rgba(74,106,165,0.04)');
    grad.addColorStop(1,   'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${particles[i].color},${0.18 * (1 - dist / 140)})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Dots
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},0.55)`;
      ctx.fill();

      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
})();

/* ── 4. Animated counters ── */
function runCounter(el) {
  const target = +el.dataset.target;
  const suffix = el.dataset.suffix || '';
  const dur    = 1800;
  const start  = performance.now();
  const tick = now => {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 4);
    el.textContent = Math.floor(eased * target).toLocaleString('en-IN') + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.hero__stat-num').forEach(runCounter);
    counterObserver.unobserve(entry.target);
  });
}, { threshold: 0.5 });

const statsEl = document.querySelector('.hero__stats');
if (statsEl) counterObserver.observe(statsEl);

/* ── 5. Mock progress bar ── */
const barFill = document.getElementById('mockBarFill');
if (barFill) {
  const barObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      barFill.style.width = '62%';
      barObs.disconnect();
    }
  }, { threshold: 0.4 });
  barObs.observe(barFill);
}

/* ── 6. Scroll reveal ── */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (!entry.isIntersecting) return;
    // Stagger siblings
    const sibs = [...(entry.target.parentElement?.querySelectorAll('.reveal') || [])];
    const idx  = sibs.indexOf(entry.target);
    setTimeout(() => entry.target.classList.add('visible'), idx * 90);
    revealObs.unobserve(entry.target);
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* ── 7. Contact form ── */
const form    = document.getElementById('contactForm');
const submitB = document.getElementById('formSubmit');
const successP = document.getElementById('formSuccess');

const fields = [
  { id: 'fname',    errId: 'fnameErr',   validate: v => v.trim().length >= 2   ? '' : 'Please enter your full name.' },
  { id: 'femail',   errId: 'femailErr',  validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.' },
  { id: 'fsubject', errId: 'fsubjectErr',validate: v => v ? '' : 'Please select a subject.' },
  { id: 'fmsg',     errId: 'fmsgErr',    validate: v => v.trim().length >= 10  ? '' : 'Message must be at least 10 characters.' },
];

function validateField(f) {
  const el  = document.getElementById(f.id);
  const err = document.getElementById(f.errId);
  const msg = f.validate(el.value);
  err.textContent = msg;
  el.classList.toggle('err', !!msg);
  return !msg;
}

fields.forEach(f => {
  const el = document.getElementById(f.id);
  el.addEventListener('blur',  () => validateField(f));
  el.addEventListener('input', () => { if (el.classList.contains('err')) validateField(f); });
});

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const allValid = fields.map(validateField).every(Boolean);
    if (!allValid) return;

    submitB.disabled = true;
    submitB.textContent = 'Sending…';
    successP.textContent = '';

    setTimeout(() => {
      submitB.disabled = false;
      submitB.textContent = 'Send Message →';
      form.reset();
      fields.forEach(f => {
        document.getElementById(f.id).classList.remove('err');
        document.getElementById(f.errId).textContent = '';
      });
      successP.textContent = '✓ Message received. We'll respond within one business day.';
      setTimeout(() => successP.textContent = '', 6000);
    }, 1400);
  });
}

/* ── 8. Active nav highlight on scroll ── */
const sections   = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav__links a[href^="#"]');
new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navAnchors.forEach(a => {
        const active = a.getAttribute('href') === `#${e.target.id}`;
        a.style.color = active ? 'var(--text)' : '';
      });
    }
  });
}, { threshold: 0.45 }).observe(document.querySelector('#hero'));
sections.forEach(s => {
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      navAnchors.forEach(a => {
        a.style.color = a.getAttribute('href') === `#${s.id}` ? 'var(--text)' : '';
      });
    }
  }, { threshold: 0.45 }).observe(s);
});
