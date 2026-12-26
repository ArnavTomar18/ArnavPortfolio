import { useEffect, useRef, useState } from 'react';

// [image, issuer, title, date, skills, description, credential ID, verify URL]; taken from the certificates
const certs = [
  ['oracle', 'Oracle University', 'OCI 2025 Certified Data Science Professional', '26 Oct 2025', 'Data science on OCI', 'Oracle Certified Professional. Valid until 26 Oct 2027.', '102984080OCI25DSOCP'],
  ['aws', 'AWS Training & Certification', 'Official Pretest: AWS Certified AI Practitioner (AIF-C01)', '1 Jan 2026', 'AI practitioner exam topics', 'Completion of the official pretest. This is not the AWS certification itself.'],
  ['ibm', 'IBM · Coursera', 'Python for Data Science, AI & Development', 'Oct 2025', 'Python, data handling', 'Online non-credit course.', '00Z4TY441F2N', 'https://coursera.org/verify/00Z4TY441F2N'],
  ['openai', 'NxtWave · OpenAI Academy', 'Generative AI Mastery Workshop', '15 Sep 2025', 'Generative AI', 'Certificate of appreciation issued by NxtWave; not an official OpenAI certification.'],
  ['deloitte', 'Deloitte · Forage', 'Data Analytics Job Simulation', '5 Aug 2025', 'Data analysis, forensic technology', 'Practical tasks in a job simulation. Verification codes are printed on the certificate.'],
  ['ashna', 'ScholarRankAI', 'Data Analyst Internship Completion', '19 Jul 2025', 'Data analysis', 'Internship conducted 7 April to 7 July 2025.', '025WI1DA0001'],
  ['infosys', 'Infosys Springboard', 'Python Case Study: Sentiment Analysis', '27 May 2025', 'Python, sentiment analysis', 'Course completion. Verify by scanning the QR code on the certificate.', '', 'https://verify.onwingspan.com'],
  ['nlp', 'Coursera Project Network', 'NLP: Twitter Sentiment Analysis', 'May 2025', 'NLP, text classification', 'Online non-credit guided project.', 'QDV6U231UXYR', 'https://coursera.org/verify/QDV6U231UXYR'],
  ['snow', 'ServiceNow', 'Micro-Certification: Welcome to ServiceNow', '17 Apr 2025', 'ServiceNow basics', 'Micro-certification.'],
];
const N = certs.length, STEP = 360 / N;
const src = (id) => `/images/c/${id}.webp`;

export default function Certifications() {
  const [pos, setPos] = useState(0); // unbounded, so rotation never jumps back
  const [drag, setDrag] = useState(0);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(0); // time of last interaction
  const box = useRef(), dlg = useRef(), start = useRef(null), moved = useRef(false);
  const current = ((pos % N) + N) % N;
  const [id, org, title, date, skills, text, cred, url] = certs[current];

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || hover || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wait = held ? Math.max(3000, held + 10000 - Date.now()) : 3000;
    const t = setTimeout(() => { if (!dlg.current.open) setPos((p) => p + 1); setHeld(0); }, wait);
    return () => clearTimeout(t);
  }, [pos, seen, hover, held]);

  const go = (p) => { setPos(p); setHeld(Date.now()); };
  const select = (i) => { let d = i - current; if (d > N / 2) d -= N; if (d < -N / 2) d += N; go(pos + d); };
  const end = () => {
    if (start.current !== null && drag) go(pos - Math.round(drag / STEP));
    start.current = null; setDrag(0);
  };
  const keys = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); go(pos + d); }
  };

  return (
    <section id="certifications" className="certifications">
      <h2>Certifications</h2>
      <div className="showcase">
        <div ref={box} className={`globe${start.current !== null ? ' dragging' : ''}`} role="group" aria-label="Certificates. Use left and right arrow keys."
          tabIndex={0} onKeyDown={keys}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
          onPointerLeave={() => { setHover(false); end(); }}
          onPointerDown={(e) => { start.current = e.clientX; moved.current = false; setHeld(Date.now()); }}
          onPointerMove={(e) => {
            if (start.current === null) return;
            const dx = e.clientX - start.current;
            if (Math.abs(dx) > 6) moved.current = true;
            if (moved.current) setDrag(dx * 0.3);
          }}
          onPointerUp={end} onPointerCancel={end}>
          <div className="orbit" style={{ transform: `translateZ(calc(var(--r) * -1)) rotateX(-7deg) rotateY(${-pos * STEP + drag}deg)` }}>
            {[0, 60, 120].map((a) => <i key={a} style={{ transform: `rotateY(${a}deg)` }} />)}
            {certs.map((c, i) => {
              const angle = (((i * STEP - pos * STEP + drag) % 360) + 540) % 360 - 180;
              const far = Math.abs(angle);
              return (
                <button key={c[0]} aria-label={c[2]} aria-pressed={i === current} tabIndex={far > 90 ? -1 : 0}
                  className={far > STEP * 1.5 ? 'far' : ''} onClick={() => !moved.current && select(i)}
                  style={{ transform: `rotateY(${i * STEP}deg) translateZ(var(--r))`, opacity: Math.max(0.12, 1 - far / 150) }}>
                  <img src={src(c[0])} alt="" loading="lazy" draggable="false" />
                </button>
              );
            })}
          </div>
        </div>
        <aside key={id} aria-live={held ? 'polite' : 'off'}>
          <h3>{title}</h3>
          <dl>
            <dt>Issuer</dt><dd>{org}</dd>
            <dt>Date</dt><dd>{date}</dd>
            {cred && <><dt>Credential ID</dt><dd>{cred}</dd></>}
            <dt>Skills</dt><dd>{skills}</dd>
          </dl>
          <p>{text}</p>
          <p className="links">
            <button className="btn" onClick={() => dlg.current.showModal()}>View certificate</button>
            {url && <a href={url} target="_blank" rel="noreferrer">Verify</a>}
          </p>
        </aside>
      </div>
      <dialog ref={dlg} aria-label={title}>
        <img src={src(id)} alt={`${title} certificate`} loading="lazy" />
        <p className="links">
          <button className="btn" onClick={() => dlg.current.close()}>Close</button>
          <a href={src(id)} target="_blank" rel="noreferrer">Open full image</a>
          {url && <a href={url} target="_blank" rel="noreferrer">Verify</a>}
        </p>
      </dialog>
    </section>
  );
}
