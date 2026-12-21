import prisma from '@/lib/prisma';
import { listBriefs } from '@/lib/briefs';

const SITE = 'https://www.geostrategicstudies.org';
export const revalidate = 3600;

export default async function sitemap() {
  const pages = [
    ['', 1.0, 'weekly'], ['/journal', 0.9, 'weekly'], ['/research', 0.8, 'weekly'], ['/submit', 0.7, 'monthly'], ['/editorial-board', 0.7, 'monthly'],
    ['/about', 0.6, 'monthly'], ['/events', 0.5, 'weekly'], ['/briefs', 0.7, 'daily'], ['/podcast', 0.4, 'monthly'], ['/support', 0.4, 'monthly'], ['/careers', 0.5, 'monthly'], ['/accessibility', 0.2, 'yearly'],
    ['/peer-review-policy', 0.5, 'yearly'], ['/ethics', 0.5, 'yearly'], ['/masthead', 0.5, 'monthly'],
    ['/apply/editor-in-chief', 0.4, 'monthly'], ['/apply/associate-editor', 0.4, 'monthly'], ['/apply/advisory-board', 0.4, 'monthly'],
    ['/privacy', 0.2, 'yearly'], ['/terms', 0.2, 'yearly'],
  ].map(([p, priority, changeFrequency]) => ({ url: SITE + p, lastModified: new Date(), changeFrequency, priority }));

  let papers = [];
  try {
    papers = await prisma.paper.findMany({ where: { published: true }, select: { id: true, updatedAt: true, type: true } });
  } catch (e) { /* database unreachable: still serve the static pages */ }

  return [
    ...pages,
    ...listBriefs().map(b => ({ url: `${SITE}/briefs/${b.slug}`, lastModified: new Date(b.date), changeFrequency: 'yearly', priority: 0.5 })),
    ...papers.map(p => ({ url: `${SITE}/papers/${p.id}`, lastModified: p.updatedAt, changeFrequency: 'yearly', priority: p.type === 'working' ? 0.8 : 0.4 })),
  ];
}
