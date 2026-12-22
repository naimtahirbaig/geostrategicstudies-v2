// Daily Briefs are markdown files in content/briefs/YYYY-MM-DD.md, read at build time.
// A new file committed to the repository deploys the site automatically.
import fs from 'fs';
import path from 'path';

const DIR = path.join(process.cwd(), 'content', 'briefs');

function parse(file) {
  const raw = fs.readFileSync(path.join(DIR, file), 'utf8');
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  const meta = {};
  let body = raw;
  if (m) {
    body = m[2];
    for (const line of m[1].split('\n')) {
      const i = line.indexOf(':');
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  const slug = file.replace(/\.md$/, '');
  const image = fs.existsSync(path.join(process.cwd(), 'public', 'brief-videos', `${slug}.jpg`)) ? `/brief-videos/${slug}.jpg` : '';
  return { slug, image, title: meta.title || slug, date: meta.date || slug, summary: meta.summary || '', youtube: /^[\w-]{11}$/.test(meta.youtube || '') ? meta.youtube : '', rumble: /^v[a-z0-9]{4,12}$/.test(meta.rumble || '') ? meta.rumble : '', video: /^\/brief-videos\/[\w-]+\.mp4$/.test(meta.video || '') ? meta.video : '', body: body.trim() };
}

export function listBriefs() {
  try {
    return fs.readdirSync(DIR)
      .filter(f => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
      .map(parse)
      .sort((a, b) => (a.slug < b.slug ? 1 : -1));
  } catch { return []; }
}

export function getBrief(slug) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(slug)) return null;
  try { return parse(`${slug}.md`); } catch { return null; }
}

export function formatDate(d) {
  try { return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d)); } catch { return d; }
}
