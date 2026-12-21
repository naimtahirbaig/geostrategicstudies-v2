import prisma from '@/lib/prisma';
import PaperView from '@/components/PaperView';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '@/lib/subscriber';

export const dynamic = 'force-dynamic'; // the full text depends on whether the reader is a confirmed subscriber

const SITE = 'https://www.geostrategicstudies.org';
const JOURNAL = 'GSSO Journal of International Security Studies';

// "Dr. A, B and C" -> ["A", "B", "C"] (titles removed, as Google Scholar expects)
function splitAuthors(s = '') {
  return s.split(/,\s*|\s+and\s+|\s*&\s*/)
    .map(a => a.replace(/^(Dr\.?|Prof\.?|Professor)\s+/i, '').trim())
    .filter(Boolean);
}

export async function generateMetadata({ params }) {
  const paper = await prisma.paper.findUnique({ where: { id: params.id } });
  if (!paper) return { title: 'Paper Not Found' };
  const desc = (paper.abstract || '').substring(0, 200);
  const path = `/papers/${paper.id}`;
  const isJournal = paper.type === 'working';

  // Citation tags for Google Scholar: only for articles published in the journal itself.
  const other = {};
  if (isJournal) {
    Object.assign(other, {
      citation_title: paper.title,
      citation_author: splitAuthors(paper.authors),
      citation_publication_date: String(paper.year || '2026'),
      citation_journal_title: JOURNAL,
      citation_publisher: 'Geo-Strategic Studies Organisation',
      citation_volume: '1',
      citation_issue: '1',
      citation_language: 'en',
      citation_abstract_html_url: SITE + path,
    });
    if (paper.doi) other.citation_doi = paper.doi;
    if (paper.tags) other.citation_keywords = paper.tags;
  }

  return {
    title: `${paper.title} — ${JOURNAL}`,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      title: paper.title,
      description: desc,
      type: 'article',
      url: path,
      siteName: 'Geo-Strategic Studies Organisation',
      authors: splitAuthors(paper.authors),
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: JOURNAL }],
    },
    twitter: { card: 'summary_large_image', title: paper.title, description: desc, images: ['/og-image.png'] },
    other,
  };
}

export default async function PaperPage({ params }) {
  const paper = await prisma.paper.findUnique({ where: { id: params.id } });
  if (!paper || !paper.published) notFound();
  
  // Get other papers for "More from this volume"
  const relatedPapers = await prisma.paper.findMany({
    where: paper.type === 'working' ? { published: true, type: 'working', id: { not: paper.id } } : { published: true, id: { not: paper.id } },
    orderBy: { createdAt: paper.type === 'working' ? 'asc' : 'desc' },
    take: 5,
  });

  const token = cookies().get(COOKIE)?.value;
  const subscriber = !!(token && (await verifyToken(token, 'a')));
  // The full text is never sent to readers who have not confirmed their email address.
  const shown = subscriber ? paper : { ...paper, fullText: paper.fullText ? 'LOCKED' : null };
  return <PaperView paper={shown} relatedPapers={relatedPapers} subscriber={subscriber} />;
}
