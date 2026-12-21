import PageShell from '@/components/site/PageShell';
import Ornament from '@/components/site/Ornament';
import NewsletterBox from '@/components/site/NewsletterBox';
import ContactForm from '@/components/site/ContactForm';
import JournalCover from '@/components/JournalCover';
import { AREAS, EMAILS, pick, fixName, parseLines, primaryArea, kindLabel, lede } from '@/lib/site';

const TICKER = ['International Relations', 'Nuclear Strategy', 'Geopolitics', 'Security Studies', 'Political Science', 'Peace & Conflict', 'Defence Analysis', 'Arms Control', 'Maritime Security', 'AI & Statecraft', 'Climate Security', 'Non-Proliferation'];

const RESOURCES = [
  ['JSTOR', 'Digital library of academic journals', 'https://www.jstor.org'],
  ['International Security (MIT Press)', 'Leading security studies journal', 'https://www.mitpressjournals.org/loi/isec'],
  ['Foreign Affairs', 'International relations and policy', 'https://www.foreignaffairs.com'],
  ['Google Scholar', 'Scholarly literature search', 'https://scholar.google.com'],
  ['ResearchGate', 'Professional research network', 'https://www.researchgate.net'],
  ['International Studies Quarterly', 'Oxford University Press / ISA', 'https://academic.oup.com/isq'],
  ['Journal of Peace Research', 'SAGE / PRIO', 'https://journals.sagepub.com/home/jpr'],
  ['ScienceDirect', 'Elsevier peer-reviewed articles', 'https://www.sciencedirect.com'],
  ['Arms Control Association', 'Non-proliferation research', 'https://www.armscontrol.org'],
  ['Bulletin of the Atomic Scientists', 'Nuclear threat assessment', 'https://thebulletin.org'],
  ['United Nations', 'International peace and security', 'https://www.un.org'],
  ['IAEA', 'International Atomic Energy Agency', 'https://www.iaea.org'],
];

const H2 = { fontSize: 'clamp(34px, 3.8vw, 54px)', lineHeight: 1.1 };

function SectionTitle({ eyebrow, title, center = false, children }) {
  return (
    <div className={center ? 'text-center mb-14' : 'mb-10'}>
      <div className="eyebrow text-bronze mb-3">{eyebrow}</div>
      <h2 className="display" style={H2}>{title}</h2>
      {center && <Ornament w={56} className="mt-5" />}
      {children && <p className={`mt-4 text-[18px] text-body ${center ? 'max-w-[680px] mx-auto' : 'max-w-[680px]'}`}>{children}</p>}
    </div>
  );
}

const shortTitle = (t = '') => t.split(':')[0];

export default function PublicSite({ data }) {
  const { papers = [], content = {} } = data;
  const series = papers.filter(p => p.type === 'working').slice().reverse(); // oldest first = article order
  const others = papers.filter(p => p.type !== 'working');

  const flagship = papers.find(p => p.id === (content.flagship_paper_id || '').trim()) || series[0] || papers[0];
  const pickIds = (content.mostread_ids || '').split(',').map(s => s.trim()).filter(Boolean);
  let picks = pickIds.map(id => papers.find(p => p.id === id)).filter(Boolean);
  if (!picks.length) picks = series.filter(p => p.id !== flagship?.id).slice(0, 5);
  picks = picks.slice(0, 5);

  // Left column: latest work outside the journal; journal articles fill any gap.
  const lead = others.slice(0, 3).map(p => ({ href: `/papers/${p.id}`, label: `${kindLabel(p)}${p.journal ? ' · ' + p.journal : ''}`, title: p.title, by: p.authors }));
  if (lead.length < 3) series.slice(-3 + lead.length).forEach(p => lead.push({ href: `/papers/${p.id}`, label: `Journal · ${primaryArea(p)}`, title: p.title, by: p.authors }));

  const events = parseLines(content.events, ['date', 'title', 'details', 'link']);
  const quote = pick(content, 'ceo_quote');
  const quoteBy = `${pick(content, 'ceo_name')}, ${pick(content, 'ceo_role')}, Geo-Strategic Studies Organisation`;
  const announcement = { text: content.announcement_text, linkText: content.announcement_link_text, link: content.announcement_link };

  return (
    <PageShell variant="full" announcement={announcement} tagline={content.tagline} address={content.address}>

      {/* LEAD: briefings · flagship · picks */}
      <section className="wrap pt-14 pb-20 flex flex-wrap gap-12">
        <div className="flex-[1_1_260px] min-w-0 flex flex-col gap-8 order-2 lg:order-1">
          {lead.map((l, i) => (
            <a key={i} href={l.href} className="group flex flex-col gap-2 pb-7 border-b hair">
              <span className="eyebrow text-burgundy" style={{ letterSpacing: '0.16em' }}>{l.label}</span>
              <span className="display text-[23px] leading-[1.22] group-hover:text-burgundy">{l.title}</span>
              {l.by && <span className="text-[15px] italic text-muted">{l.by}</span>}
            </a>
          ))}
        </div>

        {flagship && (
          <article className="flex-[2_1_520px] min-w-0 text-center px-2 order-1 lg:order-2">
            <div className="eyebrow text-bronze">Flagship essay · {primaryArea(flagship)}</div>
            <h1 className="display my-5" style={{ fontSize: flagship.title.length > 70 ? 'clamp(32px, 3.4vw, 50px)' : 'clamp(38px, 4.4vw, 64px)', lineHeight: 1.08 }}>
              <a href={`/papers/${flagship.id}`} className="hover:text-burgundy">{flagship.title}</a>
            </h1>
            <p className="text-[20px] leading-[1.6] text-body max-w-[640px] mx-auto mb-6">{lede(flagship.abstract)}</p>
            <div className="italic text-muted">By {flagship.authors}{flagship.type === 'working' ? `, ${pick(content, 'journal_name') || 'GSSO Journal of International Security Studies'}` : ''}</div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href={`/papers/${flagship.id}`} className="btn btn-burgundy">Read the essay</a>
              {flagship.url && <a href={flagship.url} target="_blank" rel="noreferrer" className="btn btn-outline">Download PDF</a>}
            </div>
            <Ornament fleuron className="mt-10" />
          </article>
        )}

        <div className="flex-[1_1_260px] min-w-0 order-3">
          <div className="eyebrow text-ink pb-3 border-b-2 border-gold mb-2">{pick(content, 'mostread_title')}</div>
          {picks.map((p, i) => (
            <a key={p.id} href={`/papers/${p.id}`} className="group flex gap-4 py-4 border-b hair">
              <span className="display italic text-[30px] leading-none w-7 shrink-0" style={{ color: '#8E6C2E', fontWeight: 400 }}>{i + 1}</span>
              <span className="display text-[18px] font-medium leading-[1.3] group-hover:text-burgundy">{shortTitle(p.title)}</span>
            </a>
          ))}
          <a href="/research" className="inline-block mt-5 link-gold text-[14px]">All research →</a>
        </div>
      </section>

      {/* TICKER: research areas */}
      <div className="border-y border-gold bg-cream overflow-hidden whitespace-nowrap py-3" aria-label="Research areas">
        <div className="inline-flex gsso-ticker">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="eyebrow text-bronze px-7" aria-hidden={i >= TICKER.length ? 'true' : undefined}>{t} <span className="text-gold ml-7">◆</span></span>
          ))}
        </div>
      </div>

      {/* JOURNAL */}
      <section id="journal" className="bg-parchment border-b border-gold scroll-mt-4">
        <div className="wrap py-24 flex flex-wrap gap-16 items-center">
          <div className="flex-[1_1_520px] min-w-0">
            <div className="eyebrow text-burgundy mb-4">GSSO Journal of International Security Studies · Since 2026</div>
            <h2 className="display mb-5" style={{ fontSize: 'clamp(36px, 4vw, 56px)', lineHeight: 1.08 }}>A journal of record for strategy, security and world order</h2>
            <p className="text-body mb-8 max-w-[580px]">{fixName(content.about_journal) || 'Published quarterly by the Geo-Strategic Studies Organisation. Open access under CC BY 4.0, double-blind peer reviewed, with no author fees and a permanent DOI for every article.'}</p>
            <div className="flex flex-col border-b hair">
              {series.slice(0, 6).map((p, i) => (
                <a key={p.id} href={`/papers/${p.id}`} className="group flex gap-5 items-baseline py-3.5 border-t hair">
                  <span className="display italic text-[16px] w-8 shrink-0" style={{ color: '#7E6029', fontWeight: 400 }}>{String(i + 1).padStart(2, '0')}</span>
                  <span className="flex-1 flex flex-col">
                    <span className="display text-[20px] leading-[1.3] group-hover:text-burgundy">{p.title}</span>
                    <span className="italic text-muted text-[15px]">{p.authors}{p.doi ? ` · doi:${p.doi}` : ''}</span>
                  </span>
                </a>
              ))}
            </div>
            {series.length > 6 && <a href="/journal#current-issue" className="inline-block mt-4 link-gold text-[15px]">View all {series.length} articles in Vol. 1, Issue 1 →</a>}
            <div className="flex flex-wrap gap-4 mt-8">
              <a href="#newsletter" className="btn btn-burgundy">Get journal alerts</a>
              <a href="/journal" className="btn btn-outline">Browse the issue</a>
              <a href="/peer-review-policy" className="btn btn-outline">Peer review policy</a>
            </div>
          </div>
          <div className="flex-[0_1_400px] flex justify-center min-w-0 mx-auto">
            <a href="/journal" aria-label="Open the current issue"><JournalCover lines={series.slice(0, 3).map(p => shortTitle(p.title))} /></a>
          </div>
        </div>
      </section>

      {/* OTHER PUBLICATIONS */}
      {others.length > 0 && (
        <section className="wrap pt-20"><div className="pb-20 border-b border-gold">
          <SectionTitle eyebrow="Not part of the journal" title="Other publications by GSSO researchers">
            Earlier work by GSSO researchers, published in other journals or posted as preprints. Listed for reference.
          </SectionTitle>
          <div className="grid md:grid-cols-2 gap-x-12">
            {others.map(p => (
              <a key={p.id} href={`/papers/${p.id}`} className="group flex flex-col gap-1 py-5 border-t hair">
                <span className="eyebrow text-burgundy" style={{ letterSpacing: '0.16em' }}>{kindLabel(p)}{p.journal ? ` · ${p.journal}` : ''}{p.year ? ` · ${p.year}` : ''}</span>
                <span className="display text-[21px] leading-[1.28] group-hover:text-burgundy">{p.title}</span>
                <span className="italic text-muted text-[15px]">{p.authors}</span>
              </a>
            ))}
          </div>
          <a href="/research" className="inline-block mt-6 link-gold">Browse all research by area and region →</a>
        </div></section>
      )}

      {/* ABOUT */}
      <section id="about" className="wrap py-24 scroll-mt-4">
        <div className="flex flex-wrap gap-14">
          <div className="flex-[1_1_380px] min-w-0">
            <SectionTitle eyebrow="About the organisation" title="Mission & mandate" />
            <p className="text-[19px] leading-[1.7] text-body">{pick(content, 'about_mission') || 'The Geo-Strategic Studies Organisation (GSSO) is an independent research institution and the publisher of the GSSO Journal of International Security Studies.'}</p>
            <a href="/about" className="inline-block mt-6 link-gold">More about GSSO →</a>
          </div>
          <div className="flex-[1.4_1_520px] min-w-0 grid sm:grid-cols-3 gap-8">
            {[
              ['I', 'Peer-Reviewed Research', fixName(content.about_research) || 'We produce independent research and peer-reviewed papers across international relations, nuclear strategy, regional security, and emerging threats.'],
              ['II', 'Policy Analysis', 'Strategic briefs and analyses for decision-makers navigating great-power competition, alliance dynamics, arms control, and regional instability.'],
              ['III', 'Open-Access Journal', 'The GSSO Journal of International Security Studies publishes original, peer-reviewed research papers, policy briefs, and strategic commentaries. All new submissions undergo double-blind peer review.'],
            ].map(([n, t, d]) => (
              <div key={n} className="pt-6 border-t-2 border-gold">
                <div className="display italic text-[22px]" style={{ color: '#7E6029', fontWeight: 400 }}>{n}</div>
                <h3 className="display text-[22px] mt-2 mb-3">{t}</h3>
                <p className="text-[16px] text-muted leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AREAS OF RESEARCH */}
      <section className="wrap pb-24">
        <SectionTitle center eyebrow="Areas of research" title="Where our scholars work" />
        <div className="grid gap-x-10" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {AREAS.map(a => (
            <a key={a.slug} href={`/research?area=${a.slug}`} className="group flex flex-col gap-2.5 py-8 border-t border-gold">
              <span className="display text-[26px] leading-[1.2] group-hover:text-burgundy">{a.name}</span>
              <span className="text-[16px] text-muted">{a.desc}</span>
              <span className="link-gold text-[14px]">Explore →</span>
            </a>
          ))}
        </div>
      </section>

      {/* QUOTE */}
      {quote && (
        <section className="wrap pb-24">
          <figure className="py-16 border-y-[3px] border-double border-gold text-center">
            <div className="display text-gold text-[56px] leading-none" aria-hidden="true">“</div>
            <blockquote className="display italic font-normal max-w-[920px] mx-auto mt-2" style={{ fontSize: 'clamp(26px, 2.8vw, 40px)', lineHeight: 1.35, fontWeight: 400 }}>{quote}</blockquote>
            <figcaption className="eyebrow text-bronze mt-7">{quoteBy}</figcaption>
          </figure>
        </section>
      )}

      {/* POLICY BRIEFS */}
      <section id="policy-briefs" className="bg-parchment border-y border-gold scroll-mt-4">
        <div className="wrap py-24">
          <SectionTitle eyebrow="Think-tank output" title="Policy briefs">
            Concise, policy-oriented analyses translating academic research into actionable recommendations for policymakers, diplomats, and institutional stakeholders.
          </SectionTitle>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-cream border border-gold p-8">
              <div className="eyebrow text-burgundy mb-2">Accepting submissions</div>
              <h3 className="display text-[26px] mb-3">Submit a policy brief</h3>
              <p className="text-muted leading-relaxed mb-5">GSSO invites policy briefs (2,000–4,000 words) on topics within our research domains. Briefs should include an executive summary, policy context, analysis, and concrete recommendations.</p>
              <a href="/submit" className="link-gold">See submission guidelines →</a>
            </div>
            <div className="bg-cream border border-gold p-8">
              <div className="eyebrow text-burgundy mb-2">Format</div>
              <h3 className="display text-[26px] mb-3">Brief structure</h3>
              <dl className="text-[16px] text-muted leading-relaxed space-y-2">
                {[['Executive Summary', '200-word overview with key recommendation'], ['Policy Context', 'Background and current state of the issue'], ['Analysis', 'Evidence-based assessment with data and sourcing'], ['Recommendations', 'Specific, actionable policy proposals'], ['References', 'Chicago Author-Date citation style']].map(([k, v]) => (
                  <div key={k}><dt className="inline font-semibold text-ink">{k}</dt> — <dd className="inline">{v}</dd></div>
                ))}
              </dl>
            </div>
          </div>
          {others.some(p => p.type === 'brief') && <a href="/research?type=brief" className="inline-block mt-8 link-gold">Read published policy briefs →</a>}
        </div>
      </section>

      {/* EDITORIAL BOARD & CONTRIBUTORS */}
      <section className="wrap py-24">
        <SectionTitle eyebrow="Governance" title="Editorial board & contributors">
          The journal is building an international editorial board of scholars and practitioners. Applications are open for the Editor-in-Chief, Associate Editor and Advisory Board roles, and qualified scholars can join the peer reviewer pool.
        </SectionTitle>
        <div className="grid md:grid-cols-3 gap-x-12">
          {[['Editorial Board', 'Board members, open positions and how to apply.', '/editorial-board'], ['Peer Reviewer Pool', 'Register to review manuscripts in your field of expertise.', '/editorial-board#reviewers'], ['Masthead', 'Founding Director, governance and journal information.', '/masthead']].map(([t, d, h]) => (
            <a key={t} href={h} className="group flex flex-col gap-2.5 py-8 border-t border-gold">
              <span className="display text-[26px] group-hover:text-burgundy">{t}</span>
              <span className="text-[16px] text-muted">{d}</span>
              <span className="link-gold text-[14px]">Open →</span>
            </a>
          ))}
        </div>
      </section>

      {/* EVENTS + NEWSLETTER */}
      <section className="wrap pb-24 flex flex-wrap gap-14 items-start">
        <div className="flex-[1.4_1_480px] min-w-0">
          <div className="eyebrow text-ink pb-3 border-b-2 border-gold">Forthcoming events</div>
          {events.length ? events.slice(0, 4).map((e, i) => (
            <div key={i} className="flex gap-6 py-6 border-b hair">
              <span className="display italic text-[18px] w-24 shrink-0" style={{ color: '#7A1F2B', fontWeight: 400 }}>{e.date}</span>
              <span className="flex flex-col">
                {e.link ? <a href={e.link} className="display text-[22px] hover:text-burgundy">{e.title}</a> : <span className="display text-[22px]">{e.title}</span>}
                {e.details && <span className="text-muted text-[15px] mt-1">{e.details}</span>}
              </span>
            </div>
          )) : (
            <div className="py-8 border-b hair">
              <p className="display text-[22px]">No events are scheduled yet.</p>
              <p className="text-muted mt-2">Lectures, seminars and book launches will be announced here and in the GSSO Dispatch. To invite a GSSO speaker or propose an event, <a href="/#contact" className="link-gold">get in touch</a>.</p>
            </div>
          )}
          <a href="/events" className="inline-block mt-5 link-gold text-[14px]">All events →</a>
        </div>
        <div className="flex-[1_1_340px] min-w-0">
          <NewsletterBox />
        </div>
      </section>

      {/* CALL FOR PAPERS */}
      <section id="call-for-papers" style={{ background: '#1B1A17' }} className="text-cream">
        <div className="wrap py-20 flex flex-col md:flex-row md:items-center md:justify-between gap-10">
          <div className="max-w-[700px]">
            <div className="eyebrow text-gold mb-3">Open call</div>
            <h2 className="display" style={{ ...H2, color: '#F7F3EC' }}>Call for papers</h2>
            <p className="mt-4 text-[18px]" style={{ color: '#E9E2D4' }}>The GSSO Journal of International Security Studies invites research papers, policy briefs, strategic commentaries and book reviews from scholars and practitioners worldwide. Open access, double-blind peer review, no author fees.</p>
          </div>
          <div className="flex gap-4 flex-wrap shrink-0">
            <a href="/submit" className="btn btn-gold">Guidelines & submission</a>
            <a href="/peer-review-policy" className="btn btn-ghost-light">Peer review policy</a>
          </div>
        </div>
      </section>

      {/* RESOURCES */}
      <section id="resources" className="wrap py-24 scroll-mt-4">
        <SectionTitle eyebrow="Reference" title="Further reading & resources">
          Academic journals, databases, and international organisations relevant to strategic studies and international security research.
        </SectionTitle>
        <div className="grid gap-x-10" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {RESOURCES.map(([n, d, u]) => (
            <a key={n} href={u} target="_blank" rel="noreferrer" className="group py-5 border-t hair">
              <span className="display block text-[19px] group-hover:text-burgundy">{n} <span aria-hidden="true" className="text-gold text-[14px]">↗</span></span>
              <span className="block text-[15px] text-muted mt-1">{d}</span>
            </a>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="bg-parchment border-t border-gold scroll-mt-4">
        <div className="wrap py-24 grid md:grid-cols-2 gap-14">
          <div>
            <SectionTitle eyebrow="Contact" title="Get in touch" />
            <p className="text-[18px] text-body mb-8">For editorial inquiries, manuscript submissions, board applications, or institutional collaboration.</p>
            {[['General enquiries', EMAILS.info], ['Editorial & submissions', EMAILS.submissions], ['Editor', EMAILS.editor]].map(([l, v]) => (
              <a key={l} href={`mailto:${v}`} className="group flex flex-col py-4 border-t hair">
                <span className="eyebrow text-bronze">{l}</span>
                <span className="display text-[20px] group-hover:text-burgundy break-all">{v}</span>
              </a>
            ))}
            <a href="https://www.geostrategicstudies.org" className="group flex flex-col py-4 border-t border-b hair">
              <span className="eyebrow text-bronze">Website</span>
              <span className="display text-[20px] group-hover:text-burgundy">geostrategicstudies.org</span>
            </a>
          </div>
          <div className="md:pt-24"><ContactForm /></div>
        </div>
      </section>
    </PageShell>
  );
}
