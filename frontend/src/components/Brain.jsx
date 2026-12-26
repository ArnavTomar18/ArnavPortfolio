import { useEffect, useRef } from 'react';

const BEAT = 3000; // one heartbeat; a pulse crosses its path in exactly this time

// seeded random, so the brain has the same folds on every visit
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// x: left/right, y: up, z: front(+)/back(-)
const surface = (x, y, z) => {
  const l = Math.hypot(x, y, z) || 1;
  x /= l; y /= l; z /= l;
  const w = 1 + 0.06 * Math.sin(9 * x + 4 * y) * Math.sin(8 * y - 3 * z) + 0.04 * Math.sin(11 * z + 5 * x);
  const side = x < 0 ? -1 : 1;
  return [
    side * (0.05 + Math.abs(x) * 0.68 * w),
    (y < -0.25 ? -0.25 + (y + 0.25) * 0.42 : y) * 0.78 * w + 0.08,
    z * 1.08 * w * (y > 0.4 ? 0.96 : 1),
  ];
};
const ball = () => {
  const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u);
  return [r * Math.cos(a), u, r * Math.sin(a)];
};

// Surface points with a normal for lighting. `ridge` is low inside a groove, which draws the folds.
const groove = (x, y, z) => Math.abs(
  Math.sin(6 * x + 2.6 * Math.sin(5 * y + 2 * z))
  + Math.sin(7 * y + 2.6 * Math.sin(5 * z + 3 * x))
  + Math.sin(6 * z + 2.6 * Math.sin(4 * x + 3 * y)));
const cloud = [];
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
const COUNT = 5200; // per hemisphere, spread evenly (golden-angle spiral)
for (const side of [-1, 1]) {
  for (let i = 0; i < COUNT; i++) {
    const u = 1 - (2 * (i + 0.5)) / COUNT, a = i * 2.399963, r = Math.sqrt(1 - u * u);
    const q = [Math.abs(r * Math.cos(a)) * side, u, r * Math.sin(a)];
    const p = surface(...q);
    const ridge = Math.min(1, groove(p[0], p[1], p[2]) / 0.8);
    cloud.push({ p: p.map((v) => v * (0.95 + 0.05 * ridge)), n: unit([q[0] / 0.7, q[1] / 0.78, q[2] / 1.08]), ridge });
  }
}
// cerebellum (striped) and brain stem
for (let k = 0; k < 14; k++) {
  const t = (k + 0.5) / 14, r = Math.sin(t * Math.PI), y = -0.3 - t * 0.34;
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    cloud.push({ p: [Math.cos(a) * 0.48 * r, y, -0.62 + Math.sin(a) * 0.34 * r], n: unit([Math.cos(a), 0.6 - t, Math.sin(a)]), ridge: k % 2 ? 1 : 0.15 });
  }
}
for (let k = 0; k < 14; k++) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, w = 0.13 - k * 0.004;
    cloud.push({ p: [Math.cos(a) * w, -0.3 - k * 0.042, -0.2 - k * 0.012 + Math.sin(a) * w], n: [Math.cos(a), 0, Math.sin(a)], ridge: 0.7 });
  }
}
// short paths over the surface for the local pulses
const folds = Array.from({ length: 60 }, () => {
  let p = ball(), d = ball();
  return Array.from({ length: 12 }, () => {
    d = d.map((v) => v * 0.75 + (rnd() - 0.5) * 0.9);
    p = unit(p.map((v, i) => v + d[i] * 0.1));
    return surface(...p);
  });
});

// one region per skill section, spread over the side that faces the visitor
const anchors = [[0.6, 0.35, 0.75], [0.55, 0.8, 0.35], [0.6, 0.85, -0.25], [0.6, 0.45, -0.8], [0.95, 0.15, 0.3],
  [0.95, 0.2, -0.35], [0.7, -0.2, 0.7], [0.75, -0.3, -0.05], [0.65, -0.15, -0.75]].map((p) => surface(...p));

// curved tract between two regions, bulging outwards
const tract = (a, b) => Array.from({ length: 30 }, (_, i) => {
  const t = i / 29, lift = Math.sin(t * Math.PI) * 0.22;
  return anchors[a].map((v, k) => v + (anchors[b][k] - v) * t + (k === 0 ? lift : 0));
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

      const yaw = -Math.PI / 2 + Math.sin(time / 4200) * 0.45, pitch = 0.16;
      const scale = Math.min(size / 2.55, height / 2.0) * (1 + beat * 0.025);
      const project = ([x, y, z]) => {
        const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = z * Math.cos(yaw) - x * Math.sin(yaw);
        const y1 = y * Math.cos(pitch) - z1 * Math.sin(pitch), z2 = z1 * Math.cos(pitch) + y * Math.sin(pitch);
        const k = 3.6 / (3.6 - z2);
        return [size / 2 + x1 * scale * k, height / 2 - (y1 + 0.02) * scale * k, z2];
      };
      const depth = (z) => Math.max(0, Math.min(1, (z + 0.9) / 1.8));

      const glow = g.createRadialGradient(size / 2, height / 2, 0, size / 2, height / 2, scale * 1.25);
      glow.addColorStop(0, colors['--blue']);
      glow.addColorStop(1, 'transparent');
      g.globalAlpha = 0.07 + beat * 0.09;
      g.fillStyle = glow;
      g.fillRect(0, 0, size, height);

      // light from the upper left; points are grouped by brightness to keep drawing cheap
      const levels = Array.from({ length: 10 }, () => []);
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      for (const { p, n: nm, ridge } of cloud) {
        const nx = nm[0] * cy + nm[2] * sy, nz = nm[2] * cy - nm[0] * sy;
        const ny = nm[1] * cp - nz * sp, facing = nz * cp + nm[1] * sp;
        if (facing < -0.15) continue;
        const lit = Math.max(0, -0.45 * nx + 0.6 * ny + 0.66 * facing);
        const rim = (1 - Math.max(0, facing)) ** 3;
        const v = Math.min(0.999, (0.08 + 0.92 * lit) * (0.18 + 0.82 * ridge * ridge) + rim * 0.45);
        levels[Math.floor(v * 10)].push(project(p));
      }
      const dot = Math.max(1.2, scale / 70);
      g.fillStyle = colors['--fold'];
      levels.forEach((pts, k) => {
        g.globalAlpha = 0.07 + (k / 9) * 0.88;
        g.beginPath();
        pts.forEach(([x, y]) => g.rect(x - dot / 2, y - dot / 2, dot, dot));
        g.fill();
      });
      g.lineCap = 'round';
      g.lineJoin = 'round';

      // pulses run both ways so they pass through each other
      const comet = (path, at, color, width) => {
        for (let k = 9; k >= 0; k--) {
          const u = at - k * 0.018;
          if (u < 0 || u > 1) continue;
          const i = Math.min(path.length - 2, Math.floor(u * (path.length - 1))), f = u * (path.length - 1) - i;
          const [x, y, z] = project(path[i].map((v, c) => v + (path[i + 1][c] - v) * f));
          g.globalAlpha = (1 - k / 10) * (0.35 + depth(z) * 0.65);
          g.fillStyle = color;
          g.shadowColor = color;
          g.shadowBlur = k ? 0 : 12 + beat * 10;
          g.beginPath();
          g.arc(x, y, width * (1 - k / 14), 0, Math.PI * 2);
          g.fill();
        }
        g.shadowBlur = 0;
      };
      tracts.forEach((tr, i) => {
        const mine = tr.a === on || tr.b === on;
        g.globalAlpha = mine ? 0.55 : 0.1;
        g.strokeStyle = colors['--pulse'];
        g.lineWidth = mine ? 1.2 : 0.7;
        g.beginPath();
        tr.path.map(project).forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
        const phase = (time / BEAT + (i % 6) / 6) % 1;
        const color = top.includes(tr.a) ? colors['--pulse-top'] : colors['--pulse'];
        comet(tr.path, phase, color, mine ? 4 : 2.6);
        comet(tr.path, 1 - ((phase + 0.5) % 1), colors['--pulse'], mine ? 3.2 : 1.8);
      });
      // every region that holds a top-5 skill fires along its own folds
      top.forEach((r, n5) => folds.slice(n5 * 11, n5 * 11 + 5).forEach((f, i) => comet(f, (time / BEAT + i / 5) % 1, colors['--pulse-top'], 3)));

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
