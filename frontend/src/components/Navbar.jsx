import { useEffect, useState } from 'react';

const ids = ['about', 'experience', 'projects', 'skills', 'certifications', 'contact'];
export const RESUME = '/Resume_Arnav.pdf';

const themes = ['light', 'dark', 'peach'];

export default function Navbar() {
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const root = location.pathname === '/' ? '' : '/';
  const next = themes[(themes.indexOf(theme) + 1) % themes.length];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);

  // saved only when the visitor chooses, so first visits follow the system theme
  const toggle = () => {
    setTheme(next);
    try { localStorage.setItem('theme', next); } catch {}
  };

  useEffect(() => {
    const onScroll = () => setActive(
      ids.filter((id) => document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.4).pop() || '');
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="nav">
      <a href={`${root}#home`} className="logo">Arnav Tomar</a>
      <span className="orb" aria-hidden="true" />
      <button className="menu" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        {ids.map((id) => (
          <a key={id} href={`${root}#${id}`} aria-current={active === id}>{id[0].toUpperCase() + id.slice(1)}</a>
        ))}
        <button onClick={toggle}>{next[0].toUpperCase() + next.slice(1)} mode</button>
        <a className="btn" href={RESUME} download>Resume</a>
      </nav>
    </header>
  );
}
