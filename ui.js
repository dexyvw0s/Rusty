'use strict';
// Снег и гирлянда. Только украшение: ничего не перехватывает мышь.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // гирлянда
  const g = document.createElement('div'); g.id = 'garland';
  const COLORS = ['#2ff3ff', '#ff3d7f', '#ffd23d', '#4dff88'];
  const build = () => {
    const w = innerWidth - 64, count = Math.max(6, Math.floor(w / 70));
    let svg = '<svg preserveAspectRatio="none" viewBox="0 0 ' + w + ' 38"><path class="wire" d="M0 4';
    for (let i = 0; i < count; i++) svg += ` Q${(i + .5) * w / count} 26 ${(i + 1) * w / count} 4`;
    g.innerHTML = svg + '"/></svg>';
    for (let i = 0; i < count; i++) {
      const x = (i + .5) * w / count, c = COLORS[i % 4], b = document.createElement('i');
      b.className = 'bulb';
      // лампочка висит на провисающей дуге: y примерно 15 в середине пролёта
      Object.assign(b.style, { left: x - 4.5 + 'px', top: '13px', background: c, boxShadow: `0 0 10px 2px ${c}`, animationDelay: (i * .45 % 3.2) + 's' });
      g.append(b);
    }
  };
  build(); document.body.append(g);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 150); });
  if (still) return;
  // снег
  const c = document.createElement('canvas'); c.id = 'snow'; document.body.append(c);
  const x = c.getContext('2d');
  let flakes = [], W, H, running = true;
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  const make = top => ({ x: Math.random() * W, y: top ? -10 : Math.random() * H, r: .8 + Math.random() * 2.2, v: .25 + Math.random() * .8, s: Math.random() * 6.28, d: .4 + Math.random() * .6 });
  size(); addEventListener('resize', size);
  flakes = Array.from({ length: 80 }, () => make(false));
  const loop = () => {
    if (!running) return;
    x.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v * (f.r > 2 ? 1.3 : 1); f.s += .012; f.x += Math.sin(f.s) * .35;
      if (f.y > H + 5) Object.assign(f, make(true));
      x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283);
      x.fillStyle = `rgba(210,250,255,${.25 + f.d * .45})`; x.shadowColor = '#2ff3ff'; x.shadowBlur = f.r * 3; x.fill();
    }
    requestAnimationFrame(loop);
  };
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) loop(); });
  loop();
})();
