import Certifications from './Certifications';
import Skills from './Skills';
export { Skills };
export { Certifications };
import { useState } from 'react';
import { Github, Linkedin, Instagram, Mail, Send, Copy } from 'lucide-react';
import projects from '../data/projects.json';

// rolls over on 1 June each year; the batch graduates in May 2028
const studyStatus = (d = new Date()) => {
  const n = d.getFullYear() - 2024 + (d.getMonth() >= 5 ? 1 : 0);
  return n > 4 ? 'graduate' : `${['first', 'second', 'third', 'fourth'][n - 1]}-year undergraduate`;
};

const Section = ({ id, title, children }) => <section id={id} className={id}><h2>{title}</h2><div>{children}</div></section>;
const Tags = ({ list }) => <ul className="tags">{list.map((t) => <li key={t}>{t}</li>)}</ul>;

export const About = () => (
  <Section id="about" title="About">
    <p className="lead">I’m a {studyStatus()} in Computer Science (Data Science) at SRMIST, Delhi NCR, working on turning data into practical systems, from analysis to machine learning models and full-stack deployments.</p>
    <dl>
      <dt>Education</dt><dd>B.Tech CSE (Data Science), SRMIST</dd>
      <dt>CGPA</dt><dd>9.4</dd>
      <dt>Interests</dt><dd>AI and machine learning, data science, full-stack development</dd>
    </dl>
  </Section>
);

const jobs = [
  ['Machine Learning Engineer Intern', 'CodSoft', 'Dec 2025 – Jan 2026', 'Built and evaluated machine learning models in Python, focusing on preprocessing, feature engineering and model performance.', ['Python', 'Feature engineering']],
  ['Data Analyst Intern', 'Ashna AI · ScholarRankAI', 'Apr 2025 – Jul 2025 · Hybrid', 'Cleaned structured datasets, ran exploratory analysis and built visual reports to support decisions for the ScholarRankAI platform.', ['Pandas', 'NumPy', 'Matplotlib']],
];
export const Experience = () => (
  <Section id="experience" title="Experience">
    <ol>{jobs.map(([role, org, when, text, tags]) => (
      <li key={org}><h3>{role}</h3><p className="muted">{org} · {when}</p><p>{text}</p><Tags list={tags} /></li>
    ))}</ol>
  </Section>
);

const Flow = ({ steps }) => (
  <div className="preview" role="img" aria-label={`Flow diagram: ${steps.join(' to ')}`}>
    {steps.map((f) => <span key={f}>{f}</span>)}
  </div>
);

function Gallery({ title, shots }) {
  const [i, setI] = useState(0);
  const shot = shots[i];
  return (
    <div className="gallery">
      <a href={shot.src} target="_blank" rel="noreferrer" title="Open full size">
        <img src={shot.src} alt={`${title}: ${shot.label}`} loading="lazy" />
      </a>
      <div className="thumbs">{shots.map((x, n) => (
        <button key={x.src} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{x.label}</button>
      ))}</div>
    </div>
  );
}

export function Projects() {
  const [cat, setCat] = useState('All');
  const [all, setAll] = useState(false);
  const list = projects.filter((p) => cat === 'All' || p.cat === cat);
  return (
    <Section id="projects" title="Projects">
      <div className="filters">{['All', 'AI & ML', 'Data science', 'Full stack', 'Other'].map((c) => (
        <button key={c} aria-pressed={cat === c} onClick={() => { setCat(c); setAll(false); }}>{c} <small>{projects.filter((p) => c === 'All' || p.cat === c).length}</small></button>
      ))}</div>
      {(all ? list : list.slice(0, 3)).map((p) => (
        <article key={p.title}>
          {p.shots ? <Gallery title={p.title} shots={p.shots} /> : <Flow steps={p.flow} />}
          <div>
            <h3>{p.title}</h3><p>{p.text}</p><Tags list={p.tags} />
            <details><summary>Project details</summary><p>{p.problem}</p>{p.shots && <Flow steps={p.flow} />}{p.details && <ul>{p.details.map((x) => <li key={x}>{x}</li>)}</ul>}</details>
            <p className="links">
              {p.case && <a href={p.case}>Case study</a>}
              {p.download && <a href={p.download} target="_blank" rel="noreferrer">Download app</a>}
              {p.code && <a href={p.code} target="_blank" rel="noreferrer"><Github aria-hidden="true" />GitHub</a>}
              {p.live && <a href={p.live} target="_blank" rel="noreferrer"><Send aria-hidden="true" />Live site</a>}
            </p>
          </div>
        </article>
      ))}
      {list.length > 3 && <button className="more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show ${list.length - 3} more projects`}</button>}
    </Section>
  );
}

export function Contact() {
  const [state, setState] = useState('idle');
  const [copied, setCopied] = useState('');
  async function copy() {
    try { await navigator.clipboard.writeText('arnavtomar1812007@gmail.com'); setCopied('Email copied'); }
    catch { setCopied('Copy failed'); }
    setTimeout(() => setCopied(''), 2500);
  }
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const { website, ...d } = Object.fromEntries(new FormData(form));
    if (website) { form.reset(); return setState('sent'); }
    if (Object.values(d).some((v) => !v.trim())) return setState('empty');
    setState('sending');
    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: 'service_xdlp08c', template_id: 'template_ze8uqgn', user_id: 'Pk5tN6wpT_dUwlCUD', template_params: d }),
      });
      if (!res.ok) throw new Error(await res.text());
      form.reset();
      setState('sent');
    } catch { setState('error'); }
  }
  const msg = { empty: 'Fill in all three fields.', sent: 'Message sent.', error: 'Message not sent. Please email me directly.' }[state];
  return (
    <Section id="contact" title="Let’s talk">
      <p className="lead">Open to internships and full-time roles in ML, data science, backend and Android.</p>
      <p className="links">
        <a href="mailto:arnavtomar1812007@gmail.com"><Mail aria-hidden="true" />arnavtomar1812007@gmail.com</a>
        <button type="button" className="copy" onClick={copy} aria-live="polite"><Copy aria-hidden="true" />{copied || 'Copy email'}</button>
        <a href="https://github.com/arnavtomar18" target="_blank" rel="noreferrer"><Github aria-hidden="true" />GitHub</a>
        <a href="https://www.linkedin.com/in/arnavtomar18" target="_blank" rel="noreferrer"><Linkedin aria-hidden="true" />LinkedIn</a>
        <a href="https://www.instagram.com/arnavtomar.18" target="_blank" rel="noreferrer"><Instagram aria-hidden="true" />Instagram</a>
      </p>
      {/* <form onSubmit={send}>
        <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <label>Name<input name="from_name" required /></label>
        <label>Email<input name="from_email" type="email" required /></label>
        <label>Message<textarea name="message" rows="4" required /></label>
        <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
        <p role="status">{msg}</p>
      </form> */}
      <p className="muted">© {new Date().getFullYear()} Arnav Tomar · <a href="#home">Back to top</a></p>
    </Section>
  );
}
