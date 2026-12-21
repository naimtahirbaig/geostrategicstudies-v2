// Shared site settings: navigation, research taxonomy and editable-content defaults.

export const SITE_URL = 'https://www.geostrategicstudies.org';
export const ORG = 'Geo-Strategic Studies Organisation';
export const JOURNAL = 'GSSO Journal of International Security Studies';

export const NAV = [
  ['Research', '/research'],
  ['Regions', '/research#regions'],
  ['The Journal', '/journal'],
  ['Policy Briefs', '/#policy-briefs'],
  ['Daily Briefs', '/briefs'],
  ['Scholars', '/editorial-board'],
  ['Events', '/events'],
  ['Podcast', '/podcast'],
  ['Call for Papers', '/submit'],
  ['About', '/about'],
  ['Contact', '/#contact'],
];

export const EMAILS = {
  info: 'info@geostrategicstudies.org',
  submissions: 'submissions@geostrategicstudies.org',
  editor: 'editor@geostrategicstudies.org',
};

// Text used when nothing has been saved in the admin panel yet.
export const DEFAULTS = {
  announcement_text: `Now available — ${JOURNAL}, Vol. 1, Issue 1 (2026)`,
  announcement_link_text: 'Read the issue',
  announcement_link: '/journal',
  tagline: 'Independent research on international security, strategy and world order',
  mostread_title: "Editors' picks",
  ceo_quote: 'Our task is to bring independent, rigorous scholarship to the questions of war, peace and power, so that those who decide can see further and choose better.',
  ceo_name: 'Dr. Naim Tahir Baig',
  ceo_role: 'Founding Director',
  address: 'Pakistan · geostrategicstudies.org',
  podcast_intro: 'Conversations with scholars and practitioners on strategy, security and world order. The first episodes are in preparation.',
};

// Always write the organisation's name with a hyphen.
export const fixName = (s = '') => String(s).replace(/Geo[\s\u00a0]+Strategic/g, 'Geo-Strategic');

export const pick = (content, key) => {
  const v = content && typeof content[key] === 'string' ? content[key].trim() : '';
  return fixName(v || DEFAULTS[key] || '');
};

// Server-side: read every editable value from the database (falls back to defaults if unreachable).
export async function getContent(prisma) {
  try {
    const rows = await prisma.siteContent.findMany();
    const o = {};
    rows.forEach(r => { o[r.key] = r.value; });
    return o;
  } catch (e) {
    return {};
  }
}

// "14 Jan 2027 | Title | Venue · details | https://link" — one event per line.
export function parseLines(text = '', fields = []) {
  return String(text || '').split('\n').map(l => l.trim()).filter(Boolean).map(line => {
    const parts = line.split('|').map(s => s.trim());
    const o = {};
    fields.forEach((f, i) => { o[f] = parts[i] || ''; });
    return o;
  }).filter(o => o[fields[1]] || o[fields[0]]);
}

// ---------- Research taxonomy ----------
export const AREAS = [
  { slug: 'international-relations', name: 'International Relations', desc: 'State behaviour, alliance dynamics and the evolution of international institutions.', kw: ['international relations', 'diplomac', 'alliance', 'non-align', 'global south', 'multipolar', 'world order', 'sovereignty', 'brics', 'institution'] },
  { slug: 'nuclear-strategy', name: 'Nuclear Strategy & Arms Control', desc: 'Deterrence, non-proliferation and the governance of strategic weapons.', kw: ['nuclear', 'deterren', 'arms control', 'proliferat', 'missile', 'warhead'] },
  { slug: 'geopolitics', name: 'Geopolitics & Grand Strategy', desc: 'Great-power competition, chokepoints, corridors and contests for influence.', kw: ['geopolit', 'grand strategy', 'great power', 'great-power', 'mineral', 'corridor', 'maritime', 'coercion', 'rivalry', 'competition'] },
  { slug: 'security-defence', name: 'Security & Defence', desc: 'Security architectures, military strategy and the conduct of war.', kw: ['defence', 'defense', 'military', 'conscription', 'remilitar', ' war ', ' war,', ' war.', 'warfare', 'escalation', 'orbital', 'armed forces'] },
  { slug: 'political-science', name: 'Political Science', desc: 'Comparative politics, governance, leadership and statecraft.', kw: [' politic', ' polity', 'governance', 'election', 'leadership', 'populis', 'democra', 'rational', 'decision-making', 'psycholog'] },
  { slug: 'peace-conflict', name: 'Peace & Conflict', desc: 'Conflict dynamics, crisis, reconstruction and humanitarian law.', kw: ['conflict', 'peace', 'crisis', 'humanitarian', 'climate', 'threat multiplier', 'reconstruction', 'gaza'] },
  { slug: 'technology', name: 'Technology & Statecraft', desc: 'AI, cyber, space and the weaponisation of emerging technology.', kw: [' ai ', 'ai-', 'artificial intelligence', 'cyber', 'deepfake', 'digital', 'disinformation', 'space', 'quantum', 'technolog'] },
  { slug: 'regional-studies', name: 'Regional Studies', desc: 'South Asia, the Middle East, the Indo-Pacific and the wider Islamic world.', kw: ['south asia', 'middle east', 'indo-pacific', 'europe', 'africa', 'iran', 'pakistan', 'india', 'china', 'afghan', 'regional'] },
];

export const REGIONS = [
  { slug: 'south-asia', name: 'South Asia', desc: 'Pakistan, India, Afghanistan and the subcontinent.', kw: ['south asia', 'pakistan', 'india', 'afghan', 'kashmir', 'subcontinent'] },
  { slug: 'middle-east', name: 'Middle East', desc: 'Iran, the Gulf, the Levant and regional order.', kw: ['middle east', 'iran', 'israel', 'gaza', 'gulf', 'saudi', 'syria', 'yemen', 'levant'] },
  { slug: 'europe', name: 'Europe & Russia', desc: 'European security, NATO and Russia.', kw: ['europe', 'nato', 'russia', 'ukraine', 'baltic'] },
  { slug: 'indo-pacific', name: 'Indo-Pacific & East Asia', desc: 'China, the Indian Ocean and the Pacific.', kw: ['china', 'chinese', 'indo-pacific', 'taiwan', 'japan', 'korea', 'indian ocean', 'asia-pacific', 'pacific'] },
  { slug: 'africa', name: 'Africa', desc: 'The Sahel, the Horn and the continent’s strategic future.', kw: ['africa', 'sahel', 'horn of africa'] },
  { slug: 'americas', name: 'Americas', desc: 'The United States, Latin America and hemispheric affairs.', kw: ['united states', 'us-iran', 'u.s.', 'american', 'washington', 'latin america', 'venezuela', 'caracas'] },
  { slug: 'global', name: 'Global & Transnational', desc: 'Issues that cross every border: technology, climate, space and finance.', kw: [] },
];

const textOf = (p) => ` ${(p.title || '')} ${(p.tags || '')} ${(p.abstract || '').slice(0, 1500)} `.toLowerCase();

export function classify(p) {
  const t = textOf(p);
  const areas = AREAS.filter(a => a.kw.some(k => t.includes(k))).map(a => a.slug);
  let regions = REGIONS.filter(r => r.kw.length && r.kw.some(k => t.includes(k))).map(r => r.slug);
  if (!regions.length) regions = ['global'];
  return { areas, regions };
}

export const areaName = (slug) => (AREAS.find(a => a.slug === slug) || {}).name || '';

// First area that matches the title (used for small labels above headlines).
export function primaryArea(p) {
  const title = ` ${(p.title || '')} ${(p.tags || '')} `.toLowerCase();
  const order = ['technology', 'nuclear-strategy', 'geopolitics', 'peace-conflict', 'security-defence', 'international-relations', 'political-science', 'regional-studies'];
  for (const s of order) { const a = AREAS.find(x => x.slug === s); if (a.kw.some(k => title.includes(k))) return a.name; }
  return 'International Security';
}

export function kindLabel(p) {
  if (p.type === 'working') return 'Journal article';
  if (p.type === 'brief') return 'Policy brief';
  if (p.type === 'thesis') return 'Thesis';
  return 'Research paper';
}

// Up to two sentences, cut at a sentence end where possible.
export function lede(text = '', max = 280) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '));
  return end > 80 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
}
