/* Canvas hearts background */
const canvas = document.getElementById('bg');
const ctx = canvas.getContext('2d');
let devicePixelRatioScale = 1;
let hearts = [];

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  devicePixelRatioScale = dpr;
  const { innerWidth: w, innerHeight: h } = window;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
}

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function createHeartParticle(x, y, size) {
  const hue = rand(330, 360); // pinks
  return {
    x: x * devicePixelRatioScale,
    y: y * devicePixelRatioScale,
    size: (size || rand(6, 16)) * devicePixelRatioScale,
    alpha: rand(0.35, 0.95),
    rotation: rand(0, Math.PI * 2),
    rotationSpeed: rand(-0.01, 0.01),
    vx: rand(-0.3, 0.3) * devicePixelRatioScale,
    vy: rand(-0.6, -0.1) * devicePixelRatioScale,
    color: `hsla(${hue}, 88%, ${rand(62, 76)}%,` // alpha appended later
  };
}

function drawHeart(x, y, size, rotation, fillStyle, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(size / 32, size / 32);
  ctx.beginPath();
  // Heart shape via cubic Beziers
  ctx.moveTo(0, 12);
  ctx.bezierCurveTo(0, 5, -14, 0, -16, -8);
  ctx.bezierCurveTo(-16, -18, -6, -20, 0, -12);
  ctx.bezierCurveTo(6, -20, 16, -18, 16, -8);
  ctx.bezierCurveTo(14, 0, 0, 5, 0, 12);
  ctx.closePath();
  ctx.fillStyle = `${fillStyle} ${alpha})`;
  ctx.shadowColor = 'rgba(255, 122, 182, 0.25)';
  ctx.shadowBlur = 8 * devicePixelRatioScale;
  ctx.fill();
  ctx.restore();
}

function initHearts() {
  hearts = [];
  const count = Math.floor(Math.min(window.innerWidth, 1400) / 16);
  for (let i = 0; i < count; i++) {
    const p = createHeartParticle(rand(0, window.innerWidth), rand(0, window.innerHeight), rand(6, 18));
    p.vy = rand(-0.3, -0.05) * devicePixelRatioScale;
    p.vx = rand(-0.15, 0.15) * devicePixelRatioScale;
    hearts.push(p);
  }
}

function step() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const h of hearts) {
    h.x += h.vx;
    h.y += h.vy;
    h.rotation += h.rotationSpeed;
    h.alpha -= 0.0008;

    drawHeart(h.x, h.y, h.size, h.rotation, h.color, Math.max(0, h.alpha));

    // recycle
    if (h.alpha <= 0 || h.y < -40 * devicePixelRatioScale || h.x < -40 * devicePixelRatioScale || h.x > canvas.width + 40 * devicePixelRatioScale) {
      Object.assign(h, createHeartParticle(rand(0, window.innerWidth), window.innerHeight + 20, rand(8, 18)));
      h.vy = rand(-0.45, -0.15) * devicePixelRatioScale;
    }
  }
  requestAnimationFrame(step);
}

function burstHearts(x, y, n = 40) {
  for (let i = 0; i < n; i++) {
    const p = createHeartParticle(x, y, rand(10, 26));
    const ang = rand(0, Math.PI * 2);
    const spd = rand(0.6, 2.6) * devicePixelRatioScale;
    p.vx = Math.cos(ang) * spd;
    p.vy = Math.sin(ang) * spd;
    p.alpha = rand(0.7, 1);
    hearts.push(p);
  }
}

resizeCanvas();
initHearts();
requestAnimationFrame(step);
window.addEventListener('resize', () => { resizeCanvas(); initHearts(); });

/* Interactions */
const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');
const celebrate = document.getElementById('celebrate');
const btnClose = document.getElementById('btn-close');

function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

function moveNoButton(ev) {
  // Make it float as fixed
  btnNo.classList.add('is-floating');
  const rect = btnNo.getBoundingClientRect();
  const padding = 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Prefer moving away from cursor if event exists
  let targetX = Math.random() * (vw - rect.width - padding * 2) + padding;
  let targetY = Math.random() * (vh - rect.height - padding * 2) + padding;
  if (ev && ev.clientX != null && ev.clientY != null) {
    const dx = rect.x - ev.clientX;
    const dy = rect.y - ev.clientY;
    const len = Math.hypot(dx, dy) || 1;
    const awayX = clamp(rect.x + (dx / len) * 200, padding, vw - rect.width - padding);
    const awayY = clamp(rect.y + (dy / len) * 200, padding, vh - rect.height - padding);
    // Blend away vector with random
    targetX = (awayX * 0.7) + (targetX * 0.3);
    targetY = (awayY * 0.7) + (targetY * 0.3);
  }

  btnNo.style.left = Math.round(targetX) + 'px';
  btnNo.style.top = Math.round(targetY) + 'px';
}

let noMoves = 0;
function onNoHover(ev) {
  noMoves++;
  moveNoButton(ev);
  burstHearts(ev.clientX || window.innerWidth / 2, ev.clientY || window.innerHeight / 2, clamp(10 + noMoves, 10, 60));
}

btnNo.addEventListener('mouseenter', onNoHover);
btnNo.addEventListener('click', onNoHover);
btnNo.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];
  onNoHover({ clientX: t.clientX, clientY: t.clientY });
}, { passive: true });

btnYes.addEventListener('click', (e) => {
  celebrate.classList.remove('hidden');
  const x = e.clientX || window.innerWidth / 2;
  const y = e.clientY || window.innerHeight / 2;
  burstHearts(x, y, 120);
});

btnClose.addEventListener('click', () => celebrate.classList.add('hidden'));
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') celebrate.classList.add('hidden');
});

// A gentle idle sparkle
setInterval(() => {
  burstHearts(rand(40, window.innerWidth - 40), rand(40, window.innerHeight - 40), 3);
}, 2200);