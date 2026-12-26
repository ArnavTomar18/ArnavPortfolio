import { pages } from '../data/pages';

const Block = ({ b }) => {
  if (typeof b === 'string') return <p>{b}</p>;
  if (b.list) return <ul>{b.list.map((x) => <li key={x}>{x}</li>)}</ul>;
  if (b.flow) return <div className="preview wide" role="img" aria-label={b.flow.join(' to ')}>{b.flow.map((x) => <span key={x}>{x}</span>)}</div>;
  const [head, ...rows] = b.table;
  return (
    <div className="scroll"><table>
      <thead><tr>{head.map((x) => <th key={x}>{x}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((x) => <td key={x}>{x}</td>)}</tr>)}</tbody>
    </table></div>
  );
};

export default function Page({ page }) {
  return (
    <div className="page">
      <p className="muted">{page.kind}</p>
      <h1>{page.title}</h1>
      <p className="lead">{page.summary}</p>
      {page.sections.map(([h, blocks]) => <div key={h}><h2>{h}</h2>{blocks.map((b, i) => <Block key={i} b={b} />)}</div>)}
      {page.links && <p className="links">{page.links.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noreferrer">{label}</a>)}</p>}
      <p className="links"><a href="/#projects">← Back to projects</a>{pages.filter((p) => p.path !== page.path).map((p) => <a key={p.path} href={p.path}>{p.title}</a>)}</p>
    </div>
  );
}
