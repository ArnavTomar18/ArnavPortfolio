import { Component, lazy, Suspense, useEffect, useState } from 'react';
import { RESUME } from './Navbar';

const Sculpture = lazy(() => import('./Sculpture'));
const lite = matchMedia('(max-width: 800px)').matches || navigator.connection?.saveData;
const hasGL = !lite && (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
const fallback = (
  <svg viewBox="-100 -100 200 200" className="fallback" aria-hidden="true">
    {[0, 60, 120].map((r) => <ellipse key={r} rx="85" ry="30" transform={`rotate(${r})`} />)}
    <circle r="28" />
  </svg>
);
class Safe extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? fallback : this.props.children; }
}

const clock = () => new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });

export default function Hero() {
  const [time, setTime] = useState(clock);
  useEffect(() => {
    const t = setInterval(() => setTime(clock()), 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <section id="home" className="hero">
      <div className="intro">
        <p className="status">Open to internships roles</p>
        <p className="status">Modinagar, India · {time} IST</p>
        <h1>ARNAV<br />TOMAR.</h1>
        <p className="role">Data Science · Machine Learning · Backend · Android</p>
        <p>Building intelligent systems through data, machine learning, and modern AI.</p>
        <p><a className="btn" href="#projects">Explore projects</a> <a className="btn ghost" href={RESUME} download>Download resume</a></p>
      </div>
      <div className="stage" aria-hidden="true">
        {hasGL ? <Safe><Suspense fallback={fallback}><Sculpture /></Suspense></Safe> : fallback}
        <span className="note n1">Data</span><span className="note n2">Models</span><span className="note n3">Systems</span>
      </div>
    </section>
  );
}
