/**
 * script.js — Birthday Website Main Controller
 * Pages: loading → passcode → title → letter → heart → flashcards → night → celebration → final
 */
'use strict';

/* ══════════════════════════════════════════════
   STATE
══════════════════════════════════════════════ */
const PASSCODE = '2910';
let currentPage = -1; // -1 = loading
let isTransitioning = false;

const pages = [
  'page-passcode',
  'page-title',
  'page-letter',
  'page-heart',
  'page-flash',
  'page-night',
  'page-celebration',
  'page-final'
];

/* ══════════════════════════════════════════════
   UTILITY
══════════════════════════════════════════════ */
function $(id) { return document.getElementById(id); }

function showToast(msg, dur = 2200) {
  const t = $('easter-toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), dur);
}

/* ══════════════════════════════════════════════
   LOADING SCREEN
══════════════════════════════════════════════ */
function startLoading() {
  const bar = $('progress-bar');
  const loading = $('loading-screen');
  loading.classList.add('active');
  let pct = 0;

  const iv = setInterval(() => {
    pct += Math.random() * 3.5 + 1;
    if (pct >= 100) { pct = 100; clearInterval(iv); }
    bar.style.width = pct + '%';
    if (pct >= 100) {
      setTimeout(() => {
        loading.classList.remove('active');
        loading.classList.add('exit');
        setTimeout(() => {
          loading.style.display = 'none';
          goToPage(0);
        }, 700);
      }, 400);
    }
  }, 45);
}

/* ══════════════════════════════════════════════
   PAGE NAVIGATION
══════════════════════════════════════════════ */
function goToPage(idx) {
  if (isTransitioning) return;
  if (idx < 0 || idx >= pages.length) return;
  isTransitioning = true;

  const prev = currentPage;
  currentPage = idx;

  // Hide previous
  if (prev >= 0) {
    const el = $(pages[prev]);
    el.classList.remove('active');
    el.classList.add('exit');
    setTimeout(() => el.classList.remove('exit'), 800);

    // Stop heart animation when leaving heart page
    if (pages[prev] === 'page-heart') {
      HeartAnimation.stop();
    }
  }

  // Show next
  const next = $(pages[idx]);
  next.classList.add('active');

  setTimeout(() => { isTransitioning = false; }, 700);

  // Page-specific init
  onPageEnter(pages[idx]);
}

function goBack() {
  if (currentPage <= 0) return;
  goToPage(currentPage - 1);
}

function goNext() {
  if (currentPage < pages.length - 1) goToPage(currentPage + 1);
}

function onPageEnter(pageId) {
  switch (pageId) {
    case 'page-title':    initTitlePage();    break;
    case 'page-letter':   initLetterPage();   break;
    case 'page-heart':    initHeartPage();    break;
    case 'page-flash':    initFlashPage();    break;
    case 'page-night':    initNightPage();    break;
    case 'page-celebration': initCelebration(); break;
    case 'page-final':    initFinalPage();    break;
  }
}

/* ══════════════════════════════════════════════
   PASSCODE PAGE — on-screen keypad
══════════════════════════════════════════════ */
let pinValue = '';

function updateDots() {
  for (let i = 0; i < 4; i++) {
    const dot = document.getElementById('dot' + i);
    if (i < pinValue.length) dot.classList.add('filled');
    else dot.classList.remove('filled');
  }
}

function initPasscode() {
  const card = $('passcode-card');
  const err = $('error-msg');
  const keypad = $('keypad');
  pinValue = '';

  keypad.addEventListener('click', (e) => {
    const btn = e.target.closest('.key-btn');
    if (!btn) return;
    e.stopPropagation();

    // Tap animation
    btn.classList.remove('tap-anim');
    void btn.offsetWidth;
    btn.classList.add('tap-anim');
    setTimeout(() => btn.classList.remove('tap-anim'), 200);

    const val = btn.dataset.val;
    if (val === 'clear') {
      pinValue = '';
      err.classList.remove('show');
    } else if (val === 'back') {
      pinValue = pinValue.slice(0, -1);
      err.classList.remove('show');
    } else if (pinValue.length < 4) {
      pinValue += val;
      if (pinValue.length === 4) {
        setTimeout(() => checkPasscode(pinValue, card, err), 120);
      }
    }
    updateDots();
  });

  // Also support physical keyboard
  document.addEventListener('keydown', handleKeyboardPin);
}

function handleKeyboardPin(e) {
  if (currentPage !== 0) return;
  const card = $('passcode-card');
  const err = $('error-msg');
  if (e.key >= '0' && e.key <= '9' && pinValue.length < 4) {
    pinValue += e.key;
    updateDots();
    if (pinValue.length === 4) setTimeout(() => checkPasscode(pinValue, card, err), 120);
  } else if (e.key === 'Backspace') {
    pinValue = pinValue.slice(0, -1);
    err.classList.remove('show');
    updateDots();
  }
}

function checkPasscode(entered, card, err) {
  if (entered === PASSCODE) {
    err.classList.remove('show');
    card.classList.add('glow');
    // Disable keypad
    $('keypad').style.pointerEvents = 'none';
    setTimeout(() => triggerUnlockAnimation(), 600);
  } else {
    card.classList.add('shake');
    err.classList.add('show');
    setTimeout(() => {
      card.classList.remove('shake');
      $('keypad').style.pointerEvents = '';
      pinValue = '';
      updateDots();
    }, 600);
  }
}

/* ══════════════════════════════════════════════
   UNLOCK MAGIC ANIMATION
══════════════════════════════════════════════ */
function triggerUnlockAnimation() {
  const overlay = $('unlock-overlay');
  const canvas = $('unlock-canvas');
  const W = canvas.width = window.innerWidth;
  const H = canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');

  overlay.classList.add('active');

  const particles = [];
  const symbols = ['❤️','✨','⭐','🌸','💕','💗'];

  // Create burst particles
  for (let i = 0; i < 160; i++) {
    const angle = (i / 160) * Math.PI * 2;
    const speed = 3 + Math.random() * 8;
    particles.push({
      x: W / 2, y: H / 2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      sym: symbols[Math.floor(Math.random() * symbols.length)],
      size: 12 + Math.random() * 18,
      life: 1,
      decay: 0.012 + Math.random() * 0.01,
      gravity: 0.15 + Math.random() * 0.1,
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.2
    });
  }

  let frame = 0;

  function loop() {
    ctx.clearRect(0, 0, W, H);
    // Radial glow
    const grd = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.min(W,H)*0.6);
    const t = Math.min(frame / 60, 1);
    grd.addColorStop(0, `rgba(255,182,193,${0.5 * t})`);
    grd.addColorStop(0.5, `rgba(216,180,254,${0.25 * t})`);
    grd.addColorStop(1, 'rgba(216,180,254,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    let alive = false;
    for (const p of particles) {
      if (p.life <= 0) continue;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.97;
      p.life -= p.decay;
      p.rot += p.rotV;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.font = `${p.size}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.sym, 0, 0);
      ctx.restore();
    }

    frame++;
    if (alive && frame < 160) {
      requestAnimationFrame(loop);
    } else {
      overlay.classList.remove('active');
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.style.display = 'none';
        goToPage(1); // Go to birthday title page
      }, 100);
    }
  }

  loop();
}

/* ══════════════════════════════════════════════
   TITLE PAGE — floating particle bg
══════════════════════════════════════════════ */
let titleAnimId = null;
function initTitlePage() {
  const canvas = $('title-canvas');
  if (!canvas) return;
  if (titleAnimId) cancelAnimationFrame(titleAnimId);
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const W = canvas.width, H = canvas.height;
  const pts = [];
  const emojis = ['✨','⭐','🌸','❤️','☁','🎀'];
  for (let i = 0; i < 30; i++) {
    pts.push({
      x: Math.random() * W, y: Math.random() * H,
      vy: -(0.3 + Math.random() * 0.5),
      vx: (Math.random() - 0.5) * 0.4,
      size: 14 + Math.random() * 12,
      alpha: 0.3 + Math.random() * 0.5,
      sym: emojis[Math.floor(Math.random() * emojis.length)],
      phase: Math.random() * Math.PI * 2
    });
  }

  let t = 0;
  function draw() {
    titleAnimId = requestAnimationFrame(draw);
    ctx.clearRect(0, 0, W, H);
    t += 0.02;
    for (const p of pts) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(t + p.phase) * 0.3;
      if (p.y < -30) { p.y = H + 20; p.x = Math.random() * W; }
      ctx.save();
      ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(t * 1.5 + p.phase));
      ctx.font = `${p.size}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.sym, p.x, p.y);
      ctx.restore();
    }
  }
  draw();
}

/* ══════════════════════════════════════════════
   LETTER PAGE — typewriter
══════════════════════════════════════════════ */
const LETTER_TEXT = `Happy 18th birthday to my favorite human, sadaa hua aaloo 💗 From being bench partners since 6th grade to becoming such an important part of my life, we've really come a long way. Even though we didn't talk all the time back then, the little moments, random conversations, and stupid jokes somehow became memories I still smile about. Watching you grow up into this amazing person makes me genuinely so happy and proud. You annoy me a lot sometimes, but honestly life would feel a little incomplete without you now - I hope your 18th year brings you endless happiness, success, and bhagwan tumhe shakti de mujhe sambhalne ki 🫶 Stay the same cute, annoying person you are because that's exactly what makes you special. Love you boifren 🫶`;

let letterTyping = false;
let letterDone = false;

function initLetterPage() {
  const body = $('letter-body');
  if (letterDone) return;
  body.textContent = '';
  letterTyping = true;

  let i = 0;
  const cursor = document.createElement('span');
  cursor.className = 'cursor-blink';
  cursor.textContent = '|';

  function type() {
    if (i <= LETTER_TEXT.length) {
      body.textContent = LETTER_TEXT.slice(0, i);
      body.appendChild(cursor);
      i++;
      const delay = LETTER_TEXT[i - 1] === ' ' ? 40 : (Math.random() < 0.1 ? 80 : 28);
      setTimeout(type, delay);
    } else {
      letterTyping = false;
      letterDone = true;
      // Remove cursor after finish
      setTimeout(() => cursor.remove(), 1500);
    }
  }
  type();
}

/* ══════════════════════════════════════════════
   HEART PAGE
══════════════════════════════════════════════ */
function initHeartPage() {
  setTimeout(() => HeartAnimation.start(), 100);
}

/* ══════════════════════════════════════════════
   FLASHCARD PAGE
══════════════════════════════════════════════ */
const CARDS = [
  { emoji: '😈', text: "You're my favorite person to annoy." },
  { emoji: '🥴', text: "Because you're annoying... but you're MY annoying." },
  { emoji: '💞', text: "Because you're my biggest headache and my biggest comfort at the same time." },
  { emoji: '🥺', text: "Because I still get happy when I see your name pop up." },
  { emoji: '🌍', text: "Because you're my favorite human." },
  { emoji: '🫶', text: "Because you're my boifren." },
  { emoji: '🥔❤️', text: "Because you're my sadaa hua aaloo." },
  { emoji: '😝', text: "well i don't need any reasons to love you — bass slide badhane ke liye likh diye 😝😝" },
];

let flashIdx = 0;
let flashFlipping = false;
let flashReady = false;

function initFlashPage() {
  flashIdx = 0;
  flashFlipping = false;
  flashReady = true;
  $('flash-next-hint').style.display = 'none';
  renderFlashcard();
}

function renderFlashcard() {
  const card = $('flashcard');
  const front = card.querySelector('.fc-front');
  const back = card.querySelector('.fc-back');
  const counter = $('flash-counter');
  const c = CARDS[flashIdx];

  front.innerHTML = `<span class="fc-emoji">${c.emoji}</span><span class="fc-text">${c.text}</span>`;
  back.innerHTML = `<span class="fc-back-label">reason ${flashIdx + 1}</span><span>${c.text}</span>`;
  card.style.transform = '';
  counter.textContent = `${flashIdx + 1} / ${CARDS.length}`;
}

function flipCard() {
  if (flashFlipping) return;
  flashFlipping = true;

  const card = $('flashcard');
  card.classList.add('flipping');

  setTimeout(() => {
    flashIdx = (flashIdx + 1) % CARDS.length;
    renderFlashcard();
    card.classList.remove('flipping');
    flashFlipping = false;

    if (flashIdx === 0) {
      // Showed all cards
      $('flash-next-hint').style.display = 'block';
    }
  }, 325);
}

/* ══════════════════════════════════════════════
   NIGHT SKY PAGE
══════════════════════════════════════════════ */
let nightAnimId = null;
const WISHES = [
  'May all your dreams come true 🌙',
  'You deserve every happiness 💫',
  'Happy 18th, Tarush! ⭐',
  'This year will be magical ✨',
  'So proud of who you are 🫶',
  'Every star loves you 🌸',
  'Keep shining always ❤️',
  'You are so loved 💗',
];

function initNightPage() {
  const canvas = $('night-canvas');
  if (!canvas) return;
  if (nightAnimId) cancelAnimationFrame(nightAnimId);

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // Stars
  const stars = [];
  for (let i = 0; i < 260; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.5 + Math.random() * 2,
      alpha: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.5
    });
  }

  // Fireflies
  const flies = [];
  for (let i = 0; i < 28; i++) {
    flies.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      r: 1.5 + Math.random() * 2,
      alpha: 0,
      growing: true,
      phase: Math.random() * Math.PI * 2
    });
  }

  // Spawn wish bubbles
  const wishesEl = $('wishes-container');
  if (wishesEl) {
    wishesEl.innerHTML = '';
    let wi = 0;
    function spawnWish() {
      if (currentPage !== pages.indexOf('page-night')) return;
      const div = document.createElement('div');
      div.className = 'wish-bubble';
      div.textContent = WISHES[wi % WISHES.length];
      div.style.left = (10 + Math.random() * 70) + '%';
      div.style.top = (40 + Math.random() * 40) + '%';
      div.style.animationDelay = '0s';
      div.style.animationDuration = (6 + Math.random() * 4) + 's';
      wishesEl.appendChild(div);
      wi++;
      setTimeout(() => div.remove(), 10000);
      setTimeout(spawnWish, 2500 + Math.random() * 2000);
    }
    spawnWish();
  }

  let t = 0;
  function draw() {
    nightAnimId = requestAnimationFrame(draw);
    ctx.clearRect(0, 0, W, H);
    t += 0.016;

    // Stars
    for (const s of stars) {
      const a = s.alpha * (0.4 + 0.6 * Math.abs(Math.sin(t * s.speed + s.phase)));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#fff';
      ctx.shadowBlur = s.r * 3;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Fireflies
    for (const f of flies) {
      f.x += f.vx + Math.sin(t * 1.2 + f.phase) * 0.4;
      f.y += f.vy + Math.cos(t * 0.9 + f.phase) * 0.4;
      if (f.x < 0) f.x = W; if (f.x > W) f.x = 0;
      if (f.y < 0) f.y = H; if (f.y > H) f.y = 0;
      if (f.growing) { f.alpha += 0.015; if (f.alpha >= 1) f.growing = false; }
      else { f.alpha -= 0.008; if (f.alpha <= 0) { f.growing = true; f.x = Math.random()*W; f.y = Math.random()*H; } }
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.alpha);
      ctx.fillStyle = '#a8ff78';
      ctx.shadowColor = '#a8ff78';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  draw();
}

/* ══════════════════════════════════════════════
   CELEBRATION PAGE — Pinterest aesthetic confetti
══════════════════════════════════════════════ */
let confettiAnimId = null;

function initCelebration() {
  const canvas = $('confetti-canvas');
  if (!canvas) return;
  if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // Pinterest palette: muted, warm, dreamy
  const palette = [
    '#FFBDCE', // blush
    '#D8B4FE', // lavender
    '#FDE68A', // soft butter
    '#A7F3D0', // mint
    '#FBCFE8', // petal pink
    '#C4B5FD', // periwinkle
    '#FCA5A5', // coral
    '#BAE6FD', // sky
    '#F9A8D4', // rose
    '#D9F99D', // lime cream
  ];

  // Shape types: circle, petal, ribbon, star, heart, square
  function makeConfetti(i) {
    const x = Math.random() * W;
    const y = -20 - Math.random() * H * 0.6;
    const color = palette[Math.floor(Math.random() * palette.length)];
    const type = ['circle','petal','ribbon','star','square','heart'][Math.floor(Math.random() * 6)];
    return {
      x, y,
      vx: (Math.random() - 0.5) * 1.2,
      vy: 0.8 + Math.random() * 2.2,
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.07,
      size: 6 + Math.random() * 12,
      color,
      type,
      wave: Math.random() * Math.PI * 2,
      waveAmp: 0.4 + Math.random() * 0.8,
      alpha: 0.75 + Math.random() * 0.25,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.03 + Math.random() * 0.04,
    };
  }

  const pieces = [];
  for (let i = 0; i < 140; i++) pieces.push(makeConfetti(i));

  function drawShape(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 0.5;

    const s = p.size;
    switch (p.type) {
      case 'circle':
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.5, s * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'petal':
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.4, s * 0.25, s * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        // lighter center shimmer
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.4, s * 0.1, s * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'ribbon': {
        const w = s * 0.22, h = s * 0.9;
        ctx.beginPath();
        ctx.moveTo(-w, -h/2);
        ctx.quadraticCurveTo(w * 1.5, 0, -w, h/2);
        ctx.quadraticCurveTo(-w * 2.5, 0, -w, -h/2);
        ctx.fill();
        break;
      }

      case 'star': {
        const r1 = s * 0.5, r2 = s * 0.22, pts = 5;
        ctx.beginPath();
        for (let k = 0; k < pts * 2; k++) {
          const r = k % 2 === 0 ? r1 : r2;
          const a = (k * Math.PI) / pts - Math.PI / 2;
          k === 0 ? ctx.moveTo(Math.cos(a)*r, Math.sin(a)*r) : ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
        }
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'square': {
        const side = s * 0.55;
        ctx.beginPath();
        ctx.roundRect(-side/2, -side/2, side, side, side * 0.15);
        ctx.fill();
        break;
      }

      case 'heart': {
        const hs = s * 0.3;
        ctx.beginPath();
        ctx.moveTo(0, hs * 0.7);
        ctx.bezierCurveTo(-hs * 2, -hs * 0.5, -hs * 2, -hs * 2, 0, -hs);
        ctx.bezierCurveTo(hs * 2, -hs * 2, hs * 2, -hs * 0.5, 0, hs * 0.7);
        ctx.fill();
        break;
      }
    }
    ctx.restore();
  }

  // Gentle fireworks — soft, infrequent
  const fworks = [];
  function launchFirework() {
    const x = W * 0.15 + Math.random() * W * 0.7;
    const y = H * 0.08 + Math.random() * H * 0.35;
    const hue = [340, 280, 200, 150, 30][Math.floor(Math.random() * 5)];
    const sparks = [];
    for (let i = 0; i < 38; i++) {
      const angle = (i / 38) * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.9 + Math.random() * 0.1,
        hue, sat: 55, lit: 68 + Math.random() * 20,
        r: 1.5 + Math.random() * 2.5,
        trail: [],
      });
    }
    fworks.push({ sparks });
  }

  launchFirework();
  const fwInterval = setInterval(() => {
    if (currentPage === pages.indexOf('page-celebration')) launchFirework();
  }, 1800);

  let t = 0;
  function draw() {
    confettiAnimId = requestAnimationFrame(draw);
    // Soft fade — Pinterest pastel overlay
    ctx.fillStyle = 'rgba(255,248,252,0.22)';
    ctx.fillRect(0, 0, W, H);
    t += 0.016;

    for (const p of pieces) {
      p.wobble += p.wobbleSpeed;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.wobble) * p.waveAmp;
      p.rot += p.rotV;
      if (p.y > H + 30) {
        p.y = -20; p.x = Math.random() * W;
        p.vy = 0.8 + Math.random() * 2.2;
      }
      drawShape(ctx, p);
    }

    // Soft fireworks
    for (let fi = fworks.length - 1; fi >= 0; fi--) {
      const fw = fworks[fi];
      let alive = false;
      for (const s of fw.sparks) {
        if (s.life <= 0) continue;
        alive = true;
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();
        s.x += s.vx; s.y += s.vy;
        s.vy += 0.05; s.vx *= 0.98;
        s.life -= 0.016;

        // Draw trail
        for (let ti = 0; ti < s.trail.length; ti++) {
          const ta = (ti / s.trail.length) * s.life * 0.4;
          ctx.save();
          ctx.globalAlpha = Math.max(0, ta);
          ctx.fillStyle = `hsl(${s.hue},${s.sat}%,${s.lit}%)`;
          ctx.beginPath();
          ctx.arc(s.trail[ti].x, s.trail[ti].y, s.r * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = `hsl(${s.hue},${s.sat}%,${s.lit}%)`;
        ctx.shadowColor = `hsl(${s.hue},70%,80%)`;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (!alive) fworks.splice(fi, 1);
    }
  }
  draw();

  // Cleanup on page change
  const stopCelebration = () => clearInterval(fwInterval);
  document.addEventListener('click', stopCelebration, { once: true });
}

/* ══════════════════════════════════════════════
   FINAL PAGE
══════════════════════════════════════════════ */
let finalAnimId = null;

function initFinalPage() {
  const canvas = $('final-canvas');
  if (!canvas) return;
  if (finalAnimId) cancelAnimationFrame(finalAnimId);

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // Floating hearts
  const hearts = [];
  for (let i = 0; i < 40; i++) {
    hearts.push({
      x: Math.random() * W,
      y: H + Math.random() * H,
      vy: -(0.5 + Math.random() * 1.2),
      vx: (Math.random() - 0.5) * 0.5,
      size: 14 + Math.random() * 24,
      alpha: 0.3 + Math.random() * 0.6,
      wave: Math.random() * Math.PI * 2,
    });
  }

  const syms = ['❤️','💕','💗','💖','🌸','✨'];

  let t = 0;
  function draw() {
    finalAnimId = requestAnimationFrame(draw);
    ctx.clearRect(0, 0, W, H);
    t += 0.015;

    for (const h of hearts) {
      h.y += h.vy;
      h.x += h.vx + Math.sin(t * 0.8 + h.wave) * 0.4;
      if (h.y < -40) { h.y = H + 20; h.x = Math.random() * W; }
      ctx.save();
      ctx.globalAlpha = h.alpha * (0.7 + 0.3 * Math.sin(t + h.wave));
      ctx.font = `${h.size}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText(syms[Math.floor(Math.random() * syms.length < 0.02 ? syms.length * Math.random() : 0)], h.x, h.y);
      ctx.restore();
    }

    // Gentle glow overlay
    const grd = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.min(W,H)*0.8);
    grd.addColorStop(0, 'rgba(255,182,193,0.08)');
    grd.addColorStop(1, 'rgba(216,180,254,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);
  }
  draw();

  // Correct final canvas — just draw hearts each frame
  cancelAnimationFrame(finalAnimId);
  const hearts2 = [];
  for (let i = 0; i < 50; i++) {
    hearts2.push({
      x: Math.random() * W,
      y: H + Math.random() * H * 0.5,
      vy: -(0.4 + Math.random() * 1.2),
      vx: (Math.random() - 0.5) * 0.6,
      size: 12 + Math.random() * 26,
      alpha: 0.25 + Math.random() * 0.65,
      wave: Math.random() * Math.PI * 2,
      sym: ['❤️','💕','💗','💖','🌸','✨'][Math.floor(Math.random() * 6)],
    });
  }

  let t2 = 0;
  function draw2() {
    finalAnimId = requestAnimationFrame(draw2);
    ctx.clearRect(0, 0, W, H);
    t2 += 0.015;

    for (const h of hearts2) {
      h.y += h.vy;
      h.x += h.vx + Math.sin(t2 * 0.8 + h.wave) * 0.4;
      if (h.y < -40) { h.y = H + 20; h.x = Math.random() * W; }
      ctx.save();
      ctx.globalAlpha = h.alpha;
      ctx.font = `${h.size}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText(h.sym, h.x, h.y);
      ctx.restore();
    }
  }
  draw2();
}

/* ══════════════════════════════════════════════
   CLICK-TO-ADVANCE (non-interactive elements)
══════════════════════════════════════════════ */
const INTERACTIVE_TAGS = new Set(['INPUT','BUTTON','A','SELECT','TEXTAREA']);

document.addEventListener('click', (e) => {
  const tag = e.target.tagName;
  // Don't advance if clicking interactive elements
  if (INTERACTIVE_TAGS.has(tag)) return;
  if (e.target.closest('.passcode-card') && currentPage === 0) return;
  if (e.target.closest('.flashcard-scene')) return;

  const page = pages[currentPage];
  if (!page) return;

  if (page === 'page-passcode') return; // only via passcode input
  if (page === 'page-letter' && !letterDone) return; // wait for typing

  goNext();
});

// Back buttons
document.querySelectorAll('.back-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    goBack();
  });
});

// Flashcard scene click
const flashScene = $('flashcard-scene');
if (flashScene) {
  flashScene.addEventListener('click', (e) => {
    e.stopPropagation();
    flipCard();
  });
}

/* ══════════════════════════════════════════════
   MOUSE SPARKLE TRAIL
══════════════════════════════════════════════ */
const sparkleSyms = ['✨','⭐','🌸','💫','•','·'];
let lastSparkle = 0;

document.addEventListener('mousemove', (e) => {
  const now = Date.now();
  if (now - lastSparkle < 80) return;
  lastSparkle = now;

  const container = $('sparkle-container');
  const span = document.createElement('span');
  span.className = 'sparkle';
  span.textContent = sparkleSyms[Math.floor(Math.random() * sparkleSyms.length)];
  span.style.left = e.clientX + 'px';
  span.style.top = e.clientY + 'px';
  const angle = Math.random() * Math.PI * 2;
  const dist = 20 + Math.random() * 40;
  span.style.setProperty('--tx', `${Math.cos(angle)*dist}px`);
  span.style.setProperty('--ty', `${Math.sin(angle)*dist}px`);
  span.style.setProperty('--tx2', `${Math.cos(angle)*dist*1.4}px`);
  span.style.setProperty('--ty2', `${Math.sin(angle)*dist*1.4 + 20}px`);
  container.appendChild(span);
  setTimeout(() => span.remove(), 700);
});

/* ══════════════════════════════════════════════
   HEART BURST ON DOUBLE-CLICK
══════════════════════════════════════════════ */
const heartBurstCanvas = $('heart-burst-canvas');
const hbCtx = heartBurstCanvas.getContext('2d');
let hbParticles = [];

function resizeHB() {
  heartBurstCanvas.width = window.innerWidth;
  heartBurstCanvas.height = window.innerHeight;
}
resizeHB();
window.addEventListener('resize', resizeHB);

function burstHearts(x, y) {
  for (let i = 0; i < 30; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 6;
    hbParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      size: 14 + Math.random() * 16,
      sym: ['❤️','💕','💗','💖'][Math.floor(Math.random() * 4)],
      gravity: 0.15
    });
  }
  if (!hbRunning) hbLoop();
}

let hbRunning = false;
function hbLoop() {
  if (hbParticles.length === 0) { hbRunning = false; return; }
  hbRunning = true;
  hbCtx.clearRect(0, 0, heartBurstCanvas.width, heartBurstCanvas.height);
  for (let i = hbParticles.length - 1; i >= 0; i--) {
    const p = hbParticles[i];
    p.x += p.vx; p.y += p.vy; p.vy += p.gravity;
    p.life -= 0.025;
    if (p.life <= 0) { hbParticles.splice(i, 1); continue; }
    hbCtx.save();
    hbCtx.globalAlpha = Math.max(0, p.life);
    hbCtx.font = `${p.size}px serif`;
    hbCtx.textAlign = 'center';
    hbCtx.fillText(p.sym, p.x, p.y);
    hbCtx.restore();
  }
  requestAnimationFrame(hbLoop);
}

document.addEventListener('dblclick', (e) => {
  burstHearts(e.clientX, e.clientY);
});

/* ══════════════════════════════════════════════
   KEYBOARD EASTER EGGS
══════════════════════════════════════════════ */
let keyBuffer = '';
let keyTimer;

document.addEventListener('keydown', (e) => {
  // H key → floating heart burst from center
  if (e.key === 'h' || e.key === 'H') {
    burstHearts(window.innerWidth / 2, window.innerHeight / 2);
    return;
  }

  // Random key smashing detection
  clearTimeout(keyTimer);
  if (!['Tab','Shift','Control','Alt','Meta','Escape','Enter'].includes(e.key)) {
    keyBuffer += e.key;
  }
  keyTimer = setTimeout(() => { keyBuffer = ''; }, 1000);

  // If 6+ chars in 1 second → "stop cheating"
  if (keyBuffer.length >= 6) {
    showToast('Stop cheating 😂');
    keyBuffer = '';
  }
});

/* ══════════════════════════════════════════════
   TEDDY / POTATO EASTER EGGS
   (attach to doodle elements via event delegation)
══════════════════════════════════════════════ */
document.addEventListener('click', (e) => {
  const txt = e.target.textContent.trim();
  if (txt === '🧸') { showToast('🧸 hugs sent'); e.stopPropagation(); }
  if (txt === '🥔') { showToast('🥔 Sada hua aaloo detected.'); e.stopPropagation(); }
});

/* ══════════════════════════════════════════════
   WINDOW RESIZE — refit canvases
══════════════════════════════════════════════ */
window.addEventListener('resize', () => {
  ['title-canvas','night-canvas','confetti-canvas','final-canvas'].forEach(id => {
    const c = $(id);
    if (c && c.parentElement.classList.contains('active')) {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    }
  });
});

/* ══════════════════════════════════════════════
   BOOT
══════════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  initPasscode();
  startLoading();
});
