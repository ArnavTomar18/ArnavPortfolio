import { useState } from 'react';
import projects from '../data/projects.json';

const groups = {
  Programming: ['Python', 'Java', 'C', 'SQL (MySQL)'],
  'Machine learning': ['Scikit-learn', 'XGBoost', 'LightGBM', 'Classification', 'Regression', 'Ensemble methods', 'Model evaluation'],
  'Data analysis': ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'EDA', 'Data cleaning'],
  'NLP and data': ['Sentiment analysis', 'TF-IDF', 'Data scraping'],
  Backend: ['FastAPI', 'Spring Boot', 'REST APIs', 'PostgreSQL', 'MySQL', 'JWT', 'OAuth 2.0'],
  Android: ['Android', 'Room', 'WorkManager', 'CameraX', 'MediaPipe', 'Firebase Cloud Messaging'],
  'CS fundamentals': ['Data structures and algorithms', 'OOP', 'Operating systems', 'DBMS', 'Computer networks'],
  Tools: ['Jupyter', 'Google Colab', 'VS Code', 'Git', 'GitHub', 'Kaggle', 'Linux', 'Postman', 'Maven', 'Gradle', 'Render', 'Vercel'],
};
const uses = (s) => projects.filter((p) => p.tags.includes(s)).map((p) => p.title);
const top = [...new Set(projects.flatMap((p) => p.tags))]
  .filter((s) => Object.values(groups).flat().includes(s) || s === 'React')
  .sort((a, b) => uses(b).length - uses(a).length).slice(0, 6);
const nodes = [[95,70],[150,48],[205,62],[70,125],[128,108],[188,115],[245,105],[92,180],[150,165],[215,172],[260,155],[130,222],[188,225]];
const links = [[0,1],[1,2],[0,4],[1,4],[2,5],[2,6],[3,4],[3,7],[4,5],[4,8],[5,6],[5,9],[6,10],[7,8],[8,9],[9,10],[7,11],[8,11],[9,12],[11,12]];

export default function Skills() {
  const [open, setOpen] = useState(0);
  const [pick, setPick] = useState('Python');
  return (
    <section id="skills" className="skills">
      <h2>Skills</h2>
      <div className="skill-grid">
        <div className="panel">
          <svg viewBox="0 0 320 280" className="brain" aria-hidden="true">
            <path d="M160 30C130 8 82 22 74 55C38 62 28 108 48 134C28 170 52 212 88 214C96 250 140 262 160 236C180 262 224 250 232 214C268 212 292 170 272 134C292 108 282 62 246 55C238 22 190 8 160 30Z" />
            <path d="M160 30V236" />
            {links.map(([a, b]) => <path key={`${a}-${b}`} className="wire" d={`M${nodes[a]}H${nodes[b][0]}V${nodes[b][1]}`} />)}
            {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" style={{ animationDelay: `${i * 0.22}s` }} />)}
          </svg>
          <h3>Most used in projects</h3>
          {top.map((s) => (
            <button key={s} className="bar" aria-pressed={pick === s} onClick={() => setPick(s)}>
              <span>{s}</span><span>{uses(s).length} of {projects.length}</span>
              <i style={{ width: `${(uses(s).length / projects.length) * 100}%` }} />
            </button>
          ))}
          <p className="muted" aria-live="polite">{pick}: {uses(pick).join(', ')}</p>
        </div>
        <div className="acc">
          {Object.entries(groups).map(([name, items], i) => (
            <div key={name} className={open === i ? 'item open' : 'item'}>
              <button className="head" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                <strong>{name}</strong><span>{open === i ? '−' : '+'}</span>
                {open !== i && <small>{items.slice(0, 3).join(' · ')}</small>}
              </button>
              {open === i && (
                <div className="chips">
                  {items.map((s) => (uses(s).length
                    ? <button key={s} aria-pressed={pick === s} onClick={() => setPick(s)}>{s}</button>
                    : <span key={s}>{s}</span>))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
