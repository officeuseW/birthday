/**
 * heart.js — Particle Heart Animation
 * 3000–5000 particles forming a glowing beating heart
 * Canvas-based, 60 FPS, mouse interaction
 */

(function () {
  'use strict';

  let canvas, ctx, W, H, animId;
  let particles = [];
  let heartPoints = [];
  let mouse = { x: null, y: null };
  let phase = 'scatter';   // 'scatter' | 'form' | 'beat' | 'disperse'
  let phaseTimer = 0;
  let beatScale = 1;
  let beatDir = 1;
  let initialized = false;

  const PARTICLE_COUNT = 3600;

  /* ── Heart equation ── */
  function heartX(t) { return 16 * Math.pow(Math.sin(t), 3); }
  function heartY(t) { return -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); }

  /* ── Build heart point cloud ── */
  function buildHeartPoints(cx, cy, scale) {
    const pts = [];
    const steps = 800;
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const x = cx + heartX(t) * scale;
      const y = cy + heartY(t) * scale;
      pts.push({ x, y });
    }
    // Fill interior with random points sampled near heart
    for (let i = 0; i < PARTICLE_COUNT - steps; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = Math.random();
      const x = cx + heartX(t) * scale * (0.3 + r * 0.7);
      const y = cy + heartY(t) * scale * (0.3 + r * 0.7);
      pts.push({ x, y });
    }
    return pts;
  }

  /* ── Particle ── */
  class Particle {
    constructor(index) {
      this.index = index;
      this.reset();
    }

    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 2;
      this.vy = (Math.random() - 0.5) * 2;
      this.targetX = 0;
      this.targetY = 0;
      // Color: pink to lavender gradient
      const hue = 320 + Math.random() * 40;
      const sat = 70 + Math.random() * 30;
      const lit = 60 + Math.random() * 25;
      this.hsl = `hsl(${hue},${sat}%,${lit}%)`;
      this.alpha = 0.6 + Math.random() * 0.4;
      this.size = 1 + Math.random() * 2;
      this.speed = 0.06 + Math.random() * 0.04;
      this.phase = Math.random() * Math.PI * 2; // for twinkle
    }

    setTarget(pt) {
      this.targetX = pt.x;
      this.targetY = pt.y;
    }

    update(phase, beatScale, mouseX, mouseY) {
      if (phase === 'scatter' || phase === 'disperse') {
        // Drift freely
        this.x += this.vx;
        this.y += this.vy;
        this.vx += (Math.random() - 0.5) * 0.1;
        this.vy += (Math.random() - 0.5) * 0.1;
        this.vx *= 0.99;
        this.vy *= 0.99;
        // Wrap
        if (this.x < 0) this.x = W;
        if (this.x > W) this.x = 0;
        if (this.y < 0) this.y = H;
        if (this.y > H) this.y = 0;
        this.alpha = Math.max(0, this.alpha + (0.35 - this.alpha) * 0.02);
      } else {
        // 'form' or 'beat' — ease toward target
        const tx = this.targetX * beatScale + (W / 2) * (1 - beatScale);
        const ty = this.targetY * beatScale + (H / 2) * (1 - beatScale);
        const dx = tx - this.x;
        const dy = ty - this.y;

        // Mouse repulsion
        if (mouseX !== null) {
          const mdx = this.x - mouseX;
          const mdy = this.y - mouseY;
          const md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < 80) {
            const force = (80 - md) / 80;
            this.vx += (mdx / md) * force * 3;
            this.vy += (mdy / md) * force * 3;
          }
        }

        this.vx += dx * this.speed;
        this.vy += dy * this.speed;
        this.vx *= 0.82;
        this.vy *= 0.82;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha = Math.min(1, this.alpha + (0.85 - this.alpha) * 0.04);
      }
    }

    draw(ctx, phase) {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.hsl;
      // Glow when in heart
      if (phase === 'beat' || phase === 'form') {
        ctx.shadowColor = this.hsl;
        ctx.shadowBlur = 6 + this.size * 2;
      }
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ── Init ── */
  function init() {
    canvas = document.getElementById('heart-canvas');
    if (!canvas) return;

    ctx = canvas.getContext('2d');
    resize();

    // Create particles
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle(i));
    }

    // Compute heart target points
    const scale = Math.min(W, H) * 0.037;
    const cx = W / 2;
    const cy = H / 2;
    heartPoints = buildHeartPoints(cx, cy, scale);
    // Ensure we have enough
    while (heartPoints.length < PARTICLE_COUNT) {
      const t = Math.random() * Math.PI * 2;
      heartPoints.push({
        x: cx + heartX(t) * scale,
        y: cy + heartY(t) * scale
      });
    }

    // Assign targets
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles[i].setTarget(heartPoints[i % heartPoints.length]);
    }

    // Mouse
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (W / r.width);
      mouse.y = (e.clientY - r.top) * (H / r.height);
    });
    canvas.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

    window.addEventListener('resize', resize);
    initialized = true;
  }

  function resize() {
    if (!canvas) return;
    const parent = canvas.parentElement;
    W = canvas.width = parent ? parent.clientWidth : window.innerWidth;
    H = canvas.height = parent ? parent.clientHeight : window.innerHeight;
    if (initialized) {
      const scale = Math.min(W, H) * 0.037;
      const cx = W / 2; const cy = H / 2;
      heartPoints = buildHeartPoints(cx, cy, scale);
      while (heartPoints.length < PARTICLE_COUNT) {
        const t = Math.random() * Math.PI * 2;
        heartPoints.push({ x: cx + heartX(t) * scale, y: cy + heartY(t) * scale });
      }
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles[i].setTarget(heartPoints[i % heartPoints.length]);
      }
    }
  }

  /* ── Phase machine ── */
  const SCATTER_DUR  = 120;  // frames
  const FORM_DUR     = 200;
  const BEAT_DUR     = 220;
  const DISPERSE_DUR = 120;

  function tickPhase() {
    phaseTimer++;
    switch (phase) {
      case 'scatter':
        if (phaseTimer > SCATTER_DUR) { phase = 'form'; phaseTimer = 0; }
        break;
      case 'form':
        if (phaseTimer > FORM_DUR) { phase = 'beat'; phaseTimer = 0; }
        break;
      case 'beat':
        // Beat animation
        beatScale += beatDir * 0.003;
        if (beatScale > 1.08) beatDir = -1;
        if (beatScale < 0.95) beatDir = 1;
        if (phaseTimer > BEAT_DUR) { phase = 'disperse'; phaseTimer = 0; }
        break;
      case 'disperse':
        if (phaseTimer === 1) {
          // Explode particles outward
          for (const p of particles) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 5;
            p.vx = Math.cos(angle) * speed;
            p.vy = Math.sin(angle) * speed;
          }
        }
        if (phaseTimer > DISPERSE_DUR) {
          phase = 'scatter';
          phaseTimer = 0;
          beatScale = 1;
          beatDir = 1;
        }
        break;
    }
  }

  /* ── Render loop ── */
  function render() {
    animId = requestAnimationFrame(render);
    ctx.fillStyle = 'rgba(10,0,16,0.18)';
    ctx.fillRect(0, 0, W, H);

    tickPhase();

    for (const p of particles) {
      p.update(phase, beatScale, mouse.x, mouse.y);
      p.draw(ctx, phase);
    }
  }

  /* ── Public API ── */
  window.HeartAnimation = {
    start() {
      if (!initialized) init();
      if (animId) cancelAnimationFrame(animId);
      render();
    },
    stop() {
      if (animId) { cancelAnimationFrame(animId); animId = null; }
    }
  };
})();
