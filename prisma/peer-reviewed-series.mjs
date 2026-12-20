// Relabel the GSSO series in the database from "GSSO Working Paper Series, 2026"
// to "GSSO Peer Reviewed Series, 2026". Not run automatically: run it yourself
// against the production database once you have checked it, e.g.
//   node prisma/peer-reviewed-series.mjs
// The paper `type` value ('working') is left unchanged because the site code
// uses it to group the series; only the visible journal/series text changes.
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const result = await prisma.paper.updateMany({
    where: { journal: 'GSSO Working Paper Series, 2026' },
    data: { journal: 'GSSO Peer Reviewed Series, 2026' },
  });
  console.log('Relabelled papers:', result.count);
}

main().catch(console.error).finally(() => prisma.$disconnect());
