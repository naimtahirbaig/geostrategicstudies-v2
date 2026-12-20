// Replace "working papers" with "peer-reviewed papers" in the homepage About text
// (SiteContent keys about_mission and about_research). Run once:
//   node prisma/about-peer-reviewed.mjs
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  for (const key of ['about_mission', 'about_research']) {
    const row = await prisma.siteContent.findUnique({ where: { key } });
    if (!row) { console.log(key + ': not in database (site uses its built-in text)'); continue; }
    // \s+ also matches non-breaking and other unusual spaces between the words
    const value = row.value.replace(/\bworking[\s\u00a0\u200b-]+papers\b/gi, m => m[0] === 'W' ? 'Peer-reviewed papers' : 'peer-reviewed papers');
    if (value === row.value) {
      const i = row.value.toLowerCase().indexOf('working');
      console.log(key + ': no change needed. Text near "working":', JSON.stringify(i < 0 ? row.value.slice(0, 120) : row.value.slice(i - 10, i + 30)));
      continue;
    }
    await prisma.siteContent.update({ where: { key }, data: { value } });
    console.log(key + ': updated');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
