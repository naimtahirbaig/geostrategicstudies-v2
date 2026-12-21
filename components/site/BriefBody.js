// Minimal, safe markdown for briefs: ## headings, paragraphs, - bullets, [links](https://…) and **bold**.
// Built from React elements, so no raw HTML from the file is ever inserted into the page.
function inline(text, keyBase) {
  const parts = [];
  const re = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0, m, i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1]) parts.push(<a key={`${keyBase}-${i++}`} href={m[2]} target="_blank" rel="noreferrer noopener" className="link-gold">{m[1]}</a>);
    else parts.push(<strong key={`${keyBase}-${i++}`}>{m[3]}</strong>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default function BriefBody({ body }) {
  const blocks = body.split(/\n{2,}/);
  return (
    <div className="space-y-5 text-body text-[19px] leading-[1.8]">
      {blocks.map((b, i) => {
        const t = b.trim();
        if (!t) return null;
        if (/^##\s/.test(t)) return <h2 key={i} className="display text-[28px] mt-10 pt-6 border-t hair">{t.replace(/^##\s*/, '')}</h2>;
        const lines = t.split('\n');
        if (lines.every(l => /^[-*]\s/.test(l))) {
          return <ul key={i} className="list-disc pl-6 space-y-2">{lines.map((l, j) => <li key={j}>{inline(l.replace(/^[-*]\s+/, ''), `${i}-${j}`)}</li>)}</ul>;
        }
        return <p key={i}>{inline(t.replace(/\n/g, ' '), String(i))}</p>;
      })}
    </div>
  );
}
