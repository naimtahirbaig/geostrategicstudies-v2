import prisma from '@/lib/prisma';
import PublicSite from '@/components/PublicSite';
import { getContent } from '@/lib/site';

export const revalidate = 60; // Revalidate every 60 seconds

async function getData() {
  const [papers, content] = await Promise.all([
    prisma.paper.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' } }),
    getContent(prisma),
  ]);
  return { papers, content };
}

export default async function HomePage() {
  const data = await getData();
  return <PublicSite data={data} />;
}
