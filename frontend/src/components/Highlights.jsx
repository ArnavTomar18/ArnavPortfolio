import { pages } from '../data/pages';

const out = { target: '_blank', rel: 'noreferrer' };

export default function Highlights() {
  return (
    <section id="highlights" className="highlights">
      <h2>Beyond coursework</h2>
      <div>
        <div><h3>Hackathons</h3><ul>
          <li><strong>OpenAI NextWave:</strong> built a working Focus Detection web app using computer vision.</li>
          <li><strong>Genignite (24 hours):</strong> collaborated on a functional NLP prototype.</li>
        </ul></div>
        <div><h3>Achievements and open work</h3><ul>
          <li><strong>GitHub Pull Shark</strong> for merged pull requests.</li>
          <li><a href="https://www.kaggle.com/datasets/arnavtomar18/best-games-of-all-time" {...out}>Kaggle EDA and dataset</a>: 13.8k+ rows, 25+ upvotes.</li>
          <li><a href="https://github.com/arnavtomar18/100_days_of_ML" {...out}>100 Days of ML notebooks</a>: 15+ end-to-end models.</li>
        </ul></div>
        <div><h3>Build notes</h3><ul>
          {pages.filter((p) => p.kind === 'Build note').map((p) => <li key={p.path}><a href={p.path}>{p.title}</a></li>)}
        </ul></div>
      </div>
    </section>
  );
}
