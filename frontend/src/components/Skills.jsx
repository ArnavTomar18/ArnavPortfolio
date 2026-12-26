import { useEffect, useRef, useState } from 'react';
import Brain from './Brain';
import projects from '../data/projects.json';

const groups = {
  Programming: ['Python', 'Java', 'C', 'SQL (MySQL)'],
  'Machine learning': ['Scikit-learn', 'XGBoost', 'LightGBM', 'Classification', 'Regression', 'Ensemble methods', 'Model evaluation'],
  'Data analysis': ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'EDA', 'Data cleaning'],
  'NLP and data': ['Sentiment analysis', 'TF-IDF', 'Data scraping'],
  Backend: ['FastAPI', 'Spring Boot', 'REST APIs', 'PostgreSQL', 'MySQL', 'JWT', 'OAuth 2.0'],
  Frontend: ['React', 'Vite'],
  Android: ['Android', 'Room', 'WorkManager', 'CameraX', 'MediaPipe', 'Firebase Cloud Messaging'],
  'CS fundamentals': ['Data structures and algorithms', 'OOP', 'Operating systems', 'DBMS', 'Computer networks'],
  Tools: ['Jupyter', 'Google Colab', 'VS Code', 'Git', 'GitHub', 'Kaggle', 'Linux', 'Postman', 'Maven', 'Gradle', 'Render', 'Vercel'],
};
const uses = (s) => projects.filter((p) => p.tags.includes(s)).map((p) => p.title);
const names = Object.keys(groups);
const groupOf = (s) => names.findIndex((n) => groups[n].includes(s));
const top = [...new Set(projects.flatMap((p) => p.tags))]
  .filter((s) => groupOf(s) >= 0)
  .sort((a, b) => uses(b).length - uses(a).length).slice(0, 5);
const hot = [...new Set(top.map(groupOf))];
const AUTO = 3000; // moves to the next section
const HOLD = 5000; // stays on a section the visitor clicked

export default function Skills() {
  const [view, setView] = useState({ i: 0, ms: AUTO, turn: 0 });
  const [pick, setPick] = useState('');
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const ref = useRef(null);
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const auto = seen && !paused && !still;

  const select = (i, skill = '') => {
    setPick(skill);
    setView((v) => ({ i, ms: HOLD, turn: v.turn + 1 }));
  };

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.15 });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (!auto) return undefined;
    const id = setTimeout(() => {
      setPick('');
      setView((v) => ({ i: (v.i + 1) % names.length, ms: AUTO, turn: v.turn + 1 }));
    }, view.ms);
    return () => clearTimeout(id);
  }, [view, auto]);

  const name = names[view.i];
  return (
    <section id="skills" className="skills" ref={ref}>
      <h2>Skills</h2>
      <div className="skill-grid">
        <div className="panel">
          <Brain names={names} active={view.i} hot={hot} running={!paused} onSelect={select} />
          <h3>Most used in projects</h3>
          {top.map((s) => (
            <button key={s} className="bar hot" aria-pressed={pick === s} onClick={() => select(groupOf(s), s)}>
              <span>{s}</span><span>{uses(s).length} of {projects.length}</span>
              <i style={{ width: `${(uses(s).length / projects.length) * 100}%` }} />
            </button>
          ))}
        </div>
        <div className="side">
          <div className="tabs">
            {names.map((n, i) => (
              <button key={n} aria-pressed={view.i === i} onClick={() => select(i)}>{n}</button>
            ))}
          </div>
          <div className="panel skill-stage">
            {auto && <i key={`t${view.turn}`} className="load" style={{ animationDuration: `${view.ms}ms` }} />}
            <div key={view.turn} className="slide">
              <h3>{name}</h3>
              <div className="chips">
                {groups[name].map((s, i) => {
                  const cls = top.includes(s) ? 'hot' : undefined;
                  const style = { animationDelay: `${i * 45}ms` };
                  return uses(s).length
                    ? <button key={s} className={cls} style={style} aria-pressed={pick === s} onClick={() => select(view.i, s)}>{s}</button>
                    : <span key={s} style={style}>{s}</span>;
                })}
              </div>
              {pick && <p className="muted">{pick}: {uses(pick).join(', ')}</p>}
            </div>
          </div>
          {!still && <button className="pause" onClick={() => setPaused(!paused)}>{paused ? 'Play' : 'Pause'} animation</button>}
        </div>
      </div>
    </section>
  );
}
