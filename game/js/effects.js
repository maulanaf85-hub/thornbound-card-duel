// THORNBOUND juice: canvas particles, floating damage numbers, banners.
let canvas = null; let ctx = null; let particles = []; let rafId = 0;
export function initEffects(canvasEl) {
  canvas = canvasEl; ctx = canvas.getContext('2d');
  resizeEffects();
  window.addEventListener('resize', resizeEffects);
}
function resizeEffects() {
  if (!canvas) return;
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
}
export function burst(x, y, color, count = 26, power = 5) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * power;
    particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.6,
      life: 42 + Math.random() * 30, size: 2 + Math.random() * 4, color,
    });
  }
  runParticles();
}
export function leafRain(count = 90) {
  const colors = ['#63d653', '#ffd94d', '#ff8a3d', '#43b6ff', '#c39bff'];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * window.innerWidth, y: -20 - Math.random() * 160,
      vx: -1 + Math.random() * 2, vy: 1.4 + Math.random() * 2.4,
      life: 130 + Math.random() * 80, size: 3 + Math.random() * 5,
      color: colors[i % colors.length],
    });
  }
  runParticles();
}
function runParticles() {
  if (rafId) return;
  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 1;
      ctx.globalAlpha = Math.min(1, p.life / 34);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    rafId = particles.length ? requestAnimationFrame(tick) : 0;
    if (!particles.length) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  rafId = requestAnimationFrame(tick);
}
export function floatText(x, y, text, className = 'dmg') {
  const el = document.createElement('div');
  el.className = `floater ${className}`;
  el.textContent = text;
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}
export function centerOf(el) {
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}
export function showBanner(text, sub = '') {
  const banner = document.getElementById('banner');
  banner.innerHTML = `<div class="banner-main">${text}</div>${sub ? `<div class="banner-sub">${sub}</div>` : ''}`;
  banner.classList.remove('show');
  void banner.offsetWidth;
  banner.classList.add('show');
}
export function shake(el) {
  if (!el) return;
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}
