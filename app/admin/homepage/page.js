'use client';
import { useEffect, useState } from 'react';
import { Save, Check } from 'lucide-react';
import { DEFAULTS } from '@/lib/site';

const TEXT = [
  { key: 'announcement_text', label: 'Announcement bar: text', hint: 'The burgundy line at the very top of every page.' },
  { key: 'announcement_link_text', label: 'Announcement bar: link text' },
  { key: 'announcement_link', label: 'Announcement bar: link address', hint: 'e.g. /journal or https://…' },
  { key: 'tagline', label: 'Tagline under the name', hint: 'The italic line under "Geo-Strategic Studies Organisation".' },
  { key: 'address', label: 'Footer address line', hint: 'e.g. street address · city · country' },
];

const LONG = [
  { key: 'ceo_quote', label: 'Quote band (your quote on the homepage and About page)', rows: 3, hint: 'Shown with your name and role (from Site Content). Leave empty to show the default text below.' },
  { key: 'events', label: 'Forthcoming events', rows: 5, hint: 'One event per line: date | title | venue and details | link (optional).  Example: 14 Jan 2027 | Annual GSSO Lecture | Islamabad · Invitation only | https://…' },
  { key: 'events_past', label: 'Past events (Events page)', rows: 3, hint: 'Same format as above.' },
  { key: 'podcast_intro', label: 'Podcast page: introduction', rows: 3 },
  { key: 'podcast_episodes', label: 'Podcast episodes', rows: 4, hint: 'One per line: date | title | link | short description' },
];

export default function HomepageAdmin() {
  const [content, setContent] = useState({});
  const [papers, setPapers] = useState([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/about').then(r => r.json()).then(setContent);
    fetch('/api/papers').then(r => r.json()).then(ps => setPapers((ps || []).filter(p => p.published)));
  }, []);

  const update = (key, value) => setContent(c => ({ ...c, [key]: value }));
  const picks = (content.mostread_ids || '').split(',').map(s => s.trim()).filter(Boolean);
  const togglePick = (id) => {
    const next = picks.includes(id) ? picks.filter(x => x !== id) : [...picks, id].slice(0, 5);
    update('mostread_ids', next.join(','));
  };

  const save = async () => {
    const keys = [...TEXT, ...LONG].map(f => f.key).concat(['flagship_paper_id', 'mostread_ids', 'mostread_title']);
    const body = {};
    keys.forEach(k => { body[k] = content[k] || ''; });
    await fetch('/api/about', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="font-serif text-3xl font-bold text-gray-900">Homepage & Pages</h1>
          <p className="text-gray-500 mt-1">Choose the flagship essay and picks, and edit the announcement, quote, events and podcast. Changes appear on the site within a minute.</p>
        </div>
        <button onClick={save} className={`px-5 py-2 rounded text-sm font-semibold flex items-center gap-2 transition ${saved ? 'bg-emerald-500 text-white' : 'bg-accent hover:bg-accent-dark text-white'}`}>
          {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save All Changes</>}
        </button>
      </div>

      <div className="space-y-6">
        <div className="bg-white border rounded-lg">
          <div className="p-5 border-b"><h2 className="font-serif text-lg font-bold text-gray-900">Lead stories</h2></div>
          <div className="p-5 space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Flagship essay (centre of the homepage)</label>
              <select value={content.flagship_paper_id || ''} onChange={e => update('flagship_paper_id', e.target.value)} className="w-full border rounded px-3 py-2 text-sm">
                <option value="">Automatic: the first article of the current issue</option>
                {papers.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Title of the numbered list (right-hand column)</label>
              <input value={content.mostread_title || ''} placeholder={DEFAULTS.mostread_title} onChange={e => update('mostread_title', e.target.value)} className="w-full border rounded px-3 py-2 text-sm" />
              <p className="text-xs text-gray-500 mt-1">Use “Most read” only once you have real readership figures; until then “Editors’ picks” is accurate.</p>
            </div>
            <div>
              <div className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Numbered list: pick up to 5 papers ({picks.length}/5). None picked = the next five journal articles.</div>
              <div className="max-h-72 overflow-y-auto border rounded divide-y">
                {papers.map(p => (
                  <label key={p.id} className="flex gap-3 items-start px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
                    <input type="checkbox" checked={picks.includes(p.id)} onChange={() => togglePick(p.id)} className="mt-1" />
                    <span><span className="text-gray-900">{p.title}</span> <span className="text-gray-400">— {p.authors}</span>{picks.includes(p.id) && <span className="ml-2 text-accent font-semibold">#{picks.indexOf(p.id) + 1}</span>}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg">
          <div className="p-5 border-b"><h2 className="font-serif text-lg font-bold text-gray-900">Header & footer</h2></div>
          <div className="p-5 space-y-4">
            {TEXT.map(f => (
              <div key={f.key}>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">{f.label}</label>
                <input value={content[f.key] || ''} placeholder={DEFAULTS[f.key] || ''} onChange={e => update(f.key, e.target.value)} className="w-full border rounded px-3 py-2 text-sm" />
                {f.hint && <p className="text-xs text-gray-500 mt-1">{f.hint}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border rounded-lg">
          <div className="p-5 border-b"><h2 className="font-serif text-lg font-bold text-gray-900">Quote, events & podcast</h2></div>
          <div className="p-5 space-y-5">
            {LONG.map(f => (
              <div key={f.key}>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">{f.label}</label>
                <textarea rows={f.rows} value={content[f.key] || ''} placeholder={DEFAULTS[f.key] || ''} onChange={e => update(f.key, e.target.value)} className="w-full border rounded px-3 py-2 text-sm font-mono" />
                {f.hint && <p className="text-xs text-gray-500 mt-1">{f.hint}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
