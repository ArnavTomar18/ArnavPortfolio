import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Highlights from './components/Highlights';
import Page from './components/Page';
import { pages } from './data/pages';
import { About, Experience, Projects, Skills, Certifications, Contact } from './components/Sections';
import ChatWindow from './components/ChatWindow';

export default function App() {
  // plain links between pages; vercel.json already rewrites every path to index.html
  const page = pages.find((p) => p.path === location.pathname.replace(/\/$/, ''));
  if (page) document.title = `${page.title} | Arnav Tomar`;
  return (
    <>
      <a className="skip" href={page ? '#main' : '#about'}>Skip to content</a>
      <Navbar />
      <div className="progress" aria-hidden="true" />
      {page ? <main id="main"><Page page={page} /></main> : <main><Hero /><ul className="strip">{['Data science', 'Machine learning', 'NLP', 'Applied AI', 'Software systems'].map((t) => <li key={t}>{t}</li>)}</ul><About /><Experience /><Highlights /><Projects /><Skills /><Certifications /><Contact /></main>}
      <ChatWindow />
    </>
  );
}
