import { useEffect, useRef } from 'react';

const BEAT = 3000; // one heartbeat; a pulse crosses its path in exactly this time

// A 2D single-line drawing on a 600 x 360 board: each row is one stroke, as x,y pairs.
const strokes = [
  // outline
  '112,205 86,180 98,158 82,140 92,108 122,98 128,68 164,62 188,38 230,46 262,26 306,36 340,24 378,44 416,42 436,70 476,80 482,112 514,134 502,162 520,190 496,214 462,212 430,196 384,204 340,188 318,214 276,226 232,218 204,196 166,218 132,222 112,205',
  // folds
  '98,158 140,150 158,124 132,112 150,90 188,98 196,124 176,142 196,160 232,152 240,126 218,110 232,82 262,74 268,46 252,40',
  '188,38 204,60 190,76 172,72 188,98',
  '262,74 292,90 280,122 256,130 262,152 290,148 306,118 322,126 312,142 298,130 326,98 312,72 330,50 356,60 350,88 364,112 392,108 398,80 378,66 378,44',
  '232,152 216,176 170,172 146,188 166,218',
  '290,148 300,174 338,168 348,140 376,138 392,162 426,156 434,130 412,116 428,92 456,100 458,130 482,138 482,166 456,174 462,196 496,214',
  '94,182 128,190 150,170 190,192 232,186 262,170 300,174 320,190 340,188',
  // cerebellum
  '340,188 372,182 440,188 470,206 458,232 416,246 368,240 340,222 356,208 420,212 448,204',
  '350,226 396,232 440,222',
  // stem
  '262,222 300,214 326,226 352,262 374,300 378,328 360,336 344,318 322,276 296,240 262,222',
  // the line coming in and going out
  '0,232 30,216 62,236 90,226 112,205',
  '462,212 500,240 540,232 600,250',
];

// smooth curve through the points (Catmull-Rom)
const smooth = (row) => {
  const p = row.split(' ').map((q) => q.split(',').map(Number));
  const closed = String(p[0]) === String(p[p.length - 1]);
  const at = (i) => (closed ? p[(i + p.length - 1) % (p.length - 1)] : p[Math.max(0, Math.min(p.length - 1, i))]);
  const out = [p[0]];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
  }
  return out;
};
const lines = strokes.map(smooth);

// one point per skill section, each sitting on the drawing
const anchors = [[150, 90], [262, 74], [378, 44], [482, 112], [376, 138], [256, 130], [170, 172], [416, 246], [318, 214]];
const nearest = ([x, y]) => anchors.map(([ax, ay], i) => [Math.hypot(ax - x, ay - y), i]).sort((a, b) => a[0] - b[0])[0][1];
const region = lines.map((l) => nearest(l[l.length >> 1]));

// curved link from one section to another
const tract = (a, b) => Array.from({ length: 30 }, (_, i) => {
  const t = i / 29, [ax, ay] = anchors[a], [bx, by] = anchors[b];
  return [ax + (bx - ax) * t, ay + (by - ay) * t - Math.sin(t * Math.PI) * 26];
});
const tracts = [];
anchors.forEach((_, i) => [1, 3].forEach((step) => tracts.push({ a: i, b: (i + step) % anchors.length })));
tracts.forEach((t) => { t.path = tract(t.a, t.b); });

export default function Brain({ names, active, onSelect, hot, running }) {
  const ref = useRef(null);
  const state = useRef({});
  state.current = { names, active, hot, running };
  const hits = useRef([]);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame, visible = true, colors, read = 0;
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(canvas);

    const draw = (now) => {
      const { names: n, active: on, hot: top, running: live } = state.current;
      const time = still || !live ? 900 : now;
      if (!colors || now - read > 300) {
        const css = getComputedStyle(canvas);
        colors = Object.fromEntries(['--fold', '--pulse', '--pulse-top', '--ink', '--blue'].map((k) => [k, css.getPropertyValue(k).trim()]));
        read = now;
      }
      const size = canvas.clientWidth, height = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(size * dpr)) { canvas.width = Math.round(size * dpr); canvas.height = Math.round(height * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, size, height);

      // lub-dub: two quick swells at the start of every beat
      const t = (time % BEAT) / BEAT;
      const bump = (at, w) => Math.exp(-(((t - at) / w) ** 2));
      const beat = bump(0.08, 0.04) + 0.6 * bump(0.24, 0.05);

      const scale = Math.min(size / 610, height / 370) * (1 + beat * 0.02);
      const project = ([x, y]) => [size / 2 + (x - 300) * scale, height / 2 + (y - 180) * scale];
      const trace = (path) => {
        g.beginPath();
        path.map(project).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      };

      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = colors['--fold'];
      g.globalAlpha = 0.85;
      g.lineWidth = 1.5;
      lines.forEach(trace);

      // pulses run both ways so they pass through each other
      const comet = (path, at, color, width) => {
        for (let k = 9; k >= 0; k--) {
          const u = at - k * 0.018;
          if (u < 0 || u > 1) continue;
          const i = Math.min(path.length - 2, Math.floor(u * (path.length - 1))), f = u * (path.length - 1) - i;
          const [x, y] = project(path[i].map((v, c) => v + (path[i + 1][c] - v) * f));
          g.globalAlpha = 1 - k / 10;
          g.fillStyle = color;
          g.shadowColor = color;
          g.shadowBlur = k ? 0 : 12 + beat * 10;
          g.beginPath();
          g.arc(x, y, width * (1 - k / 14), 0, Math.PI * 2);
          g.fill();
        }
        g.shadowBlur = 0;
      };
      // pulses travel along the drawing in both directions, darker where a top-5 skill lives
      lines.forEach((l, i) => {
        const color = top.includes(region[i]) ? colors['--pulse-top'] : colors['--pulse'];
        const size2 = region[i] === on ? 4 : 2.8;
        const phase = (time / BEAT + i / lines.length) % 1;
        comet(l, phase, color, size2);
        comet(l, 1 - ((phase + 0.5) % 1), color, size2 * 0.8);
      });
      // links from the selected section
      tracts.forEach((tr, i) => {
        if (tr.a !== on && tr.b !== on) return;
        g.globalAlpha = 0.45;
        g.strokeStyle = colors['--pulse'];
        g.lineWidth = 1;
        trace(tr.path);
        comet(tr.path, (time / BEAT + (i % 6) / 6) % 1, colors['--pulse'], 3);
      });

      hits.current = anchors.slice(0, n.length).map((a, i) => {
        const [x, y] = project(a);
        const isOn = i === on;
        g.globalAlpha = 1;
        g.fillStyle = top.includes(i) ? colors['--pulse-top'] : colors['--pulse'];
        g.beginPath();
        g.arc(x, y, isOn ? 7 + beat * 3 : 4.5, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = colors['--ink'];
        g.lineWidth = isOn ? 2 : 1;
        g.stroke();
        if (isOn) {
          g.globalAlpha = 1 - t;
          g.beginPath();
          g.arc(x, y, 9 + t * 30, 0, Math.PI * 2);
          g.stroke();
          g.globalAlpha = 1;
          g.font = '600 13px Inter, system-ui, sans-serif';
          const w = g.measureText(n[i]).width + 16;
          const lx = Math.max(4, Math.min(size - w - 4, x - w / 2)), ly = y > 46 ? y - 38 : y + 16;
          g.fillStyle = colors['--ink'];
          g.beginPath();
          g.roundRect?.(lx, ly, w, 22, 11);
          g.fill();
          g.fillStyle = '#111316';
          g.fillText(n[i], lx + 8, ly + 15);
        }
        return [x, y];
      });
    };
    const loop = (now) => {
      if (visible) draw(now);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); };
  }, []);

  const click = (e) => {
    const box = ref.current.getBoundingClientRect();
    const x = e.clientX - box.left, y = e.clientY - box.top;
    const near = hits.current.map(([ax, ay], i) => [Math.hypot(ax - x, ay - y), i]).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 32) onSelect(near[1]);
  };

  // the section buttons do the same job for keyboard and screen-reader users
  return <canvas ref={ref} className="brain3d" onClick={click} aria-hidden="true" />;
}
