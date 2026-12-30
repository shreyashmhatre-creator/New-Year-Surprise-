const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const song = $('#song'), box = $('#box'), canvas = $('#sky'), ctx = canvas.getContext('2d');
const small = innerWidth < 700, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
let W, H, night = false, items = [], sparks = [], timer = 0;

// Loader never waits more than 2.5 seconds
const ready = () => $('#loader').classList.add('done');
addEventListener('load', ready); setTimeout(ready, 2500);

// Placeholder when a photo is missing
$$('.ph img').forEach(img => {
  const miss = () => img.parentElement.classList.add('missing');
  img.onerror = miss;
  if (img.complete && !img.naturalWidth) miss();
});

// Page changes
$$('[data-go]').forEach(btn => btn.onclick = () => {
  const id = btn.dataset.go, old = $('.page.active');
  // Music must start directly inside the click
  if (id === 'p3') song.play().catch(() => {});
  btn.disabled = true;
  old.classList.add('leave');
  setTimeout(() => {
    old.classList.remove('active', 'leave');
    $('#' + id).classList.add('active');
    scrollTo({ top: 0, behavior: 'instant' });
    if (id === 'p3') { night = true; document.body.classList.add('night'); items = []; }
  }, 600);
});

// Gallery entrance
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
}), { threshold: .15 });
$$('figure').forEach(f => {
  seen.observe(f);
  f.onclick = e => {
    const img = f.querySelector('img'), big = box.querySelector('img');
    big.src = img.src; big.alt = img.alt;
    big.hidden = f.querySelector('.ph').classList.contains('missing');
    box.querySelector('p').textContent = f.querySelector('figcaption').textContent;
    box.showModal();
    heart(box, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
  };
  f.onkeydown = e => { if (e.key === 'Enter') f.click(); };
});
box.onclick = e => { if (e.target === box || e.target.tagName === 'BUTTON') box.close(); };

function heart(parent, x, y) {
  const h = document.createElement('span');
  h.className = 'pop'; h.textContent = '💖';
  h.style.left = x + 'px'; h.style.top = y + 'px';
  parent.appendChild(h); setTimeout(() => h.remove(), 1000);
}

// One canvas draws every effect, which keeps phones smooth
function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

function spawn() {
  const type = night ? ['🌸', '🎈', '💗', '✨', 'confetti', 'confetti'][Math.floor(rand(0, 6))]
                     : ['💗', '✨', '🤍'][Math.floor(rand(0, 3))];
  const up = !['🌸', 'confetti'].includes(type);
  items.push({ type, x: rand(0, W), y: up ? H + 40 : -40, v: (up ? -1 : 1) * rand(.5, 1.8),
    s: rand(12, type === '🎈' ? 46 : 24), a: rand(0, 6),
    c: ['#ffd27f', '#ff9fc8', '#c79cf2'][Math.floor(rand(0, 3))] });
}

function firework() {
  const x = rand(W * .1, W * .9), y = rand(H * .1, H * .5);
  const c = ['#ffd27f', '#ff9fc8', '#c79cf2', '#fff'][Math.floor(rand(0, 4))];
  for (let i = 0, n = small ? 28 : 55; i < n; i++) {
    const a = i / n * 6.283, v = rand(1.5, 4);
    sparks.push({ x, y, c, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 });
  }
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  timer++;
  const max = night ? (small ? 45 : 90) : (small ? 14 : 28);
  if (items.length < max && timer % (night ? 4 : 20) === 0) spawn();
  if (night && timer % 55 === 0) firework();
  items = items.filter(p => p.y > -60 && p.y < H + 60);
  for (const p of items) {
    p.y += p.v; p.a += .03; p.x += Math.sin(p.a) * .7;
    ctx.globalAlpha = night ? .85 : .65;
    if (p.type === 'confetti') {
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, 8 * Math.abs(Math.cos(p.a * 3)) + 1, 12);
    } else { ctx.font = p.s + 'px serif'; ctx.fillText(p.type, p.x, p.y); }
  }
  sparks = sparks.filter(s => s.life > 0);
  for (const s of sparks) {
    s.x += s.vx; s.y += s.vy; s.vy += .03; s.life -= .014;
    ctx.globalAlpha = Math.max(s.life, 0); ctx.fillStyle = s.c;
    ctx.beginPath(); ctx.arc(s.x, s.y, 2.2, 0, 6.283); ctx.fill();
  }
  requestAnimationFrame(draw);
}
if (!calm) draw();
