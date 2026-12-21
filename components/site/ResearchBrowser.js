'use client';
import { useEffect, useMemo, useState } from 'react';

const TYPES = [['all', 'All'], ['working', 'Journal articles'], ['brief', 'Policy briefs'], ['paper', 'Other research']];

function Chip({ on, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`ui text-[13px] font-semibold tracking-[0.06em] px-3.5 min-h-[40px] border ${on ? 'bg-burgundy text-gold-pale border-burgundy' : 'bg-cream text-ink border-[#D6CFC3] hover:border-burgundy hover:text-burgundy'}`}>
      {children}
    </button>
  );
}

export default function ResearchBrowser({ items, areas, regions }) {
  const [q, setQ] = useState('');
  const [area, setArea] = useState('all');
  const [region, setRegion] = useState('all');
  const [type, setType] = useState('all');

  // Read ?area= / ?region= / ?type= / ?q= from the address on first load.
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('area')) setArea(sp.get('area'));
    if (sp.get('region')) setRegion(sp.get('region'));
    if (sp.get('type')) setType(sp.get('type'));
    if (sp.get('q')) setQ(sp.get('q'));
  }, []);

  // Keep the address in step so filtered views can be shared.
  useEffect(() => {
    const sp = new URLSearchParams();
    if (area !== 'all') sp.set('area', area);
    if (region !== 'all') sp.set('region', region);
    if (type !== 'all') sp.set('type', type);
    if (q.trim()) sp.set('q', q.trim());
    const s = sp.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${s ? '?' + s : ''}${window.location.hash}`);
  }, [area, region, type, q]);

  const found = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return items.filter(p =>
      (area === 'all' || p.areas.includes(area)) &&
      (region === 'all' || p.regions.includes(region)) &&
      (type === 'all' || (type === 'paper' ? !['working', 'brief'].includes(p.type) : p.type === type)) &&
      (!ql || `${p.title} ${p.authors} ${p.tags || ''} ${p.journal || ''}`.toLowerCase().includes(ql)));
  }, [items, q, area, region, type]);

  const clear = () => { setQ(''); setArea('all'); setRegion('all'); setType('all'); };
  const areaName = (s) => (areas.find(a => a.slug === s) || {}).name;
  const regionName = (s) => (regions.find(r => r.slug === s) || {}).name;

  return (
    <div id="browse" className="scroll-mt-6">
      <div className="border-y border-gold py-6 space-y-5">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-[1_1_320px]">
            <label htmlFor="r-search" className="label">Search titles, authors and keywords</label>
            <input id="r-search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="e.g. deterrence, Iran, critical minerals" className="field" />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Type">
            {TYPES.map(([v, l]) => <Chip key={v} on={type === v} onClick={() => setType(v)}>{l}</Chip>)}
          </div>
        </div>
        <div>
          <div className="label">Area of research</div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Area of research">
            <Chip on={area === 'all'} onClick={() => setArea('all')}>All areas</Chip>
            {areas.map(a => <Chip key={a.slug} on={area === a.slug} onClick={() => setArea(a.slug)}>{a.name}</Chip>)}
          </div>
        </div>
        <div>
          <div className="label">Region</div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Region">
            <Chip on={region === 'all'} onClick={() => setRegion('all')}>All regions</Chip>
            {regions.map(r => <Chip key={r.slug} on={region === r.slug} onClick={() => setRegion(r.slug)}>{r.name}</Chip>)}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-baseline gap-3 mt-8 mb-2">
        <p aria-live="polite" className="ui text-[14px] text-muted">
          {found.length} {found.length === 1 ? 'publication' : 'publications'}
          {area !== 'all' && <> in <strong className="text-ink">{areaName(area)}</strong></>}
          {region !== 'all' && <> · <strong className="text-ink">{regionName(region)}</strong></>}
        </p>
        {(q || area !== 'all' || region !== 'all' || type !== 'all') && <button type="button" onClick={clear} className="link-gold text-[14px] min-h-[40px]">Clear filters</button>}
      </div>

      {found.length ? (
        <ol className="border-b hair">
          {found.map(p => (
            <li key={p.id} className="py-6 border-t hair">
              <div className="eyebrow text-burgundy" style={{ letterSpacing: '0.16em' }}>{p.kind}{p.journal && p.type !== 'working' ? ` · ${p.journal}` : ''}{p.year ? ` · ${p.year}` : ''}</div>
              <a href={`/papers/${p.id}`} className="display block text-[23px] leading-[1.25] mt-1.5 hover:text-burgundy">{p.title}</a>
              <div className="italic text-muted text-[15px] mt-1">{p.authors}</div>
              <p className="text-[16px] text-body mt-2 max-w-[860px]">{p.summary}</p>
              <div className="ui flex flex-wrap gap-x-5 gap-y-1 mt-3 text-[14px]">
                <a href={`/papers/${p.id}`} className="link-gold">Abstract & full text →</a>
                {p.url && <a href={p.url} target="_blank" rel="noreferrer" className="link-gold">PDF</a>}
                {p.doi && <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer" className="text-muted hover:text-burgundy">doi:{p.doi}</a>}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="py-12 text-center border-y hair">
          <p className="display text-[24px]">No publications match these filters yet.</p>
          <button type="button" onClick={clear} className="mt-4 btn btn-outline">Show all research</button>
        </div>
      )}
    </div>
  );
}
