'use client';
import { useState } from 'react';
import PageShell from '@/components/site/PageShell';

const SITE = 'https://www.geostrategicstudies.org';

function kind(p) {
  if (p.type === 'working') return 'Journal article';
  if (p.type === 'brief') return 'Policy brief';
  if (p.type === 'thesis') return 'Thesis';
  return 'Research paper';
}

export default function PaperView({ paper, relatedPapers = [], subscriber = true }) {
  const [copied, setCopied] = useState('');
  const [size, setSize] = useState(18);
  const isJournal = paper.type === 'working';
  const isPdf = !!paper.url && /\.pdf($|\?)/i.test(paper.url);
  const link = `${SITE}/papers/${paper.id}`;
  const journal = paper.journal || 'GSSO Journal of International Security Studies';
  const citation = `${paper.authors} (${paper.year || '2026'}). "${paper.title}." ${journal}${paper.doi ? `. https://doi.org/${paper.doi}` : ''}.`;

  const copy = (text, what) => {
    try { navigator.clipboard.writeText(text); } catch (e) { /* ignore */ }
    setCopied(what);
    setTimeout(() => setCopied(''), 2000);
  };

  const locked = !subscriber && (paper.fullText || isPdf);
  const paras = paper.fullText && paper.fullText !== 'LOCKED' ? paper.fullText.split('\n\n') : [];

  return (
    <PageShell>
      {/* Title block */}
      <header className="wrap pt-14 pb-12 text-center">
        <div className="eyebrow text-burgundy">{kind(paper)}{isJournal ? ' · Vol. 1, Issue 1 (2026)' : paper.journal ? ` · ${paper.journal}` : ''}</div>
        <h1 className="display max-w-[980px] mx-auto mt-5" style={{ fontSize: paper.title.length > 90 ? 'clamp(30px, 3.4vw, 46px)' : 'clamp(34px, 4vw, 56px)', lineHeight: 1.1 }}>{paper.title}</h1>
        <p className="italic text-[20px] text-muted mt-5">{paper.authors}</p>
        <div className="ui flex flex-wrap justify-center gap-x-5 gap-y-1 mt-3 text-[14px] text-muted">
          {paper.year && <span>{paper.year}</span>}
          {paper.doi && <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" className="hover:text-burgundy">doi:{paper.doi}</a>}
          {isJournal && <span>CC BY 4.0 · Free for subscribers</span>}
        </div>
        <div className="flex flex-wrap justify-center gap-3 mt-7">
          {isPdf && <a href={paper.url} target="_blank" rel="noreferrer" className="btn btn-burgundy">Download PDF</a>}
          {paper.url && !isPdf && <a href={paper.url} target="_blank" rel="noreferrer" className="btn btn-burgundy">View publication ↗</a>}
          <a href="#cite" className="btn btn-outline">Cite this {isJournal ? 'article' : 'paper'}</a>
        </div>
        <div className="flex justify-center items-center gap-4 mt-10" aria-hidden="true">
          <span style={{ width: 100, height: 1, background: '#C5A059' }} /><span style={{ width: 8, height: 8, background: '#C5A059', transform: 'rotate(45deg)' }} /><span style={{ width: 100, height: 1, background: '#C5A059' }} />
        </div>
      </header>

      <div className="wrap pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-14">
          <article className="min-w-0">
            <section className="bg-parchment border border-gold p-8">
              <h2 className="eyebrow text-burgundy mb-3">Abstract</h2>
              <p className="text-[18px] leading-[1.75] text-body">{paper.abstract}</p>
            </section>

            {paper.tags && (
              <section className="mt-8">
                <h2 className="eyebrow text-bronze mb-3">Keywords</h2>
                <ul className="flex flex-wrap gap-2">
                  {paper.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => (
                    <li key={t}><a href={`/research?q=${encodeURIComponent(t)}`} className="ui text-[13px] px-3 py-1.5 border border-[#D6CFC3] bg-[#FFFDF8] hover:border-burgundy hover:text-burgundy inline-block">{t}</a></li>
                  ))}
                </ul>
              </section>
            )}

            {locked ? (
              <section className="mt-12 border border-gold bg-[#FFFDF8] p-10 text-center">
                <div className="text-gold text-[30px]" aria-hidden="true">❦</div>
                <h2 className="display text-[26px] mt-2">Read the full paper</h2>
                <p className="text-muted mt-2 max-w-[520px] mx-auto">The full text is free for subscribers. Enter your email address, confirm it with the link we send, and you can read and download every paper.</p>
                <div className="flex gap-3 justify-center flex-wrap mt-6">
                  <a href={`/subscribe?next=${encodeURIComponent('/papers/' + paper.id)}`} className="btn btn-burgundy">Subscribe to read</a>
                  {paper.doi && <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" className="btn btn-outline">Open-access copy via DOI</a>}
                </div>
              </section>
            ) : paper.fullText ? (
              <section className="mt-12">
                <div className="flex justify-between items-center pb-3 border-b-2 border-gold">
                  <h2 className="eyebrow text-ink">Full text</h2>
                  <div className="flex gap-2" role="group" aria-label="Text size">
                    <button type="button" onClick={() => setSize(s => Math.max(15, s - 1))} aria-label="Smaller text" className="ui w-11 h-11 border border-[#D6CFC3] hover:border-burgundy">A−</button>
                    <button type="button" onClick={() => setSize(s => Math.min(24, s + 1))} aria-label="Larger text" className="ui w-11 h-11 border border-[#D6CFC3] hover:border-burgundy text-[18px]">A+</button>
                  </div>
                </div>
                <div className="mt-6 space-y-5 text-body" style={{ fontSize: size, lineHeight: 1.8 }}>
                  {paras.map((para, i) => {
                    if (/^#{1,3}\s/.test(para) || /^\d+\.\s/.test(para)) {
                      const text = para.replace(/^#{1,3}\s*/, '').replace(/^\*\*|\*\*$/g, '');
                      return <h3 key={i} className="display text-[26px] mt-10 pt-6 border-t hair">{text}</h3>;
                    }
                    if (/^>\s/.test(para)) return <blockquote key={i} className="border-l-2 border-gold pl-5 italic text-muted my-6">{para.replace(/^>\s*/, '')}</blockquote>;
                    return <p key={i}>{para}</p>;
                  })}
                </div>
              </section>
            ) : isPdf ? (
              <section className="mt-12">
                <div className="flex justify-between items-center pb-3 border-b-2 border-gold">
                  <h2 className="eyebrow text-ink">Read the article</h2>
                  <a href={paper.url} target="_blank" rel="noreferrer" className="link-gold text-[14px]">Open PDF in a new tab ↗</a>
                </div>
                <iframe src={paper.url} title={`PDF: ${paper.title}`} className="w-full mt-6 border border-gold bg-[#FFFDF8]" style={{ height: '85vh' }} />
              </section>
            ) : (
              <section className="mt-12 border border-gold bg-[#FFFDF8] p-10 text-center">
                <div className="text-gold text-[30px]" aria-hidden="true">❦</div>
                <h2 className="display text-[26px] mt-2">Full text</h2>
                <p className="text-muted mt-2 max-w-[520px] mx-auto">{paper.url ? 'The full text is available from the original publisher.' : 'Contact the editorial office to request the full manuscript.'}</p>
                <div className="flex gap-3 justify-center flex-wrap mt-6">
                  {paper.url && <a href={paper.url} target="_blank" rel="noreferrer" className="btn btn-burgundy">View publication ↗</a>}
                  {paper.doi && <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" className="btn btn-outline">View via DOI</a>}
                  <a href={`mailto:editor@geostrategicstudies.org?subject=${encodeURIComponent('Request full text: ' + paper.title)}`} className="btn btn-outline">Request full text</a>
                </div>
              </section>
            )}
          </article>

          <aside className="space-y-8">
            <div className="lg:sticky lg:top-6 space-y-8">
              <section className="border-t-2 border-gold pt-5">
                <h2 className="eyebrow text-burgundy mb-4">{isJournal ? 'Article' : 'Paper'} details</h2>
                <dl className="space-y-3 text-[16px]">
                  <div><dt className="eyebrow text-bronze">Authors</dt><dd className="text-ink">{paper.authors}</dd></div>
                  <div><dt className="eyebrow text-bronze">Published in</dt><dd className="text-ink">{journal}</dd></div>
                  {paper.year && <div><dt className="eyebrow text-bronze">Year</dt><dd className="text-ink">{paper.year}</dd></div>}
                  {paper.doi && <div><dt className="eyebrow text-bronze">DOI</dt><dd><a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" className="link-gold break-all">{paper.doi}</a></dd></div>}
                  <div><dt className="eyebrow text-bronze">Type</dt><dd className="text-ink">{kind(paper)}</dd></div>
                </dl>
              </section>

              <section id="cite" className="border-t-2 border-gold pt-5 scroll-mt-6">
                <h2 className="eyebrow text-burgundy mb-3">Cite this {isJournal ? 'article' : 'paper'}</h2>
                <p className="bg-parchment border hair p-4 text-[15px] leading-relaxed">{citation}</p>
                <button type="button" onClick={() => copy(citation, 'cite')} className="btn btn-burgundy w-full mt-3">{copied === 'cite' ? 'Copied ✓' : 'Copy citation'}</button>
              </section>

              <section className="border-t-2 border-gold pt-5">
                <h2 className="eyebrow text-burgundy mb-3">Share</h2>
                <div className="ui grid grid-cols-3 gap-2 text-[13px] font-semibold">
                  <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(paper.title)}&url=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer" className="text-center py-3 border border-[#D6CFC3] hover:border-burgundy hover:text-burgundy">X / Twitter</a>
                  <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer" className="text-center py-3 border border-[#D6CFC3] hover:border-burgundy hover:text-burgundy">LinkedIn</a>
                  <button type="button" onClick={() => copy(link, 'link')} className="py-3 border border-[#D6CFC3] hover:border-burgundy hover:text-burgundy">{copied === 'link' ? 'Copied ✓' : 'Copy link'}</button>
                </div>
              </section>

              {relatedPapers.length > 0 && (
                <section className="border-t-2 border-gold pt-5">
                  <h2 className="eyebrow text-burgundy mb-2">{isJournal ? 'More from this issue' : 'More research'}</h2>
                  {relatedPapers.map(rp => (
                    <a key={rp.id} href={`/papers/${rp.id}`} className="group block py-3 border-b hair">
                      <span className="display block text-[17px] leading-[1.3] group-hover:text-burgundy">{rp.title}</span>
                      <span className="block italic text-muted text-[14px] mt-0.5">{rp.authors}</span>
                    </a>
                  ))}
                </section>
              )}
            </div>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
