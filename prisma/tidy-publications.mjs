// Removes the ISSN from site content and gives the older (non-series) papers accurate labels.
//   node prisma/tidy-publications.mjs
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const del = await prisma.siteContent.deleteMany({ where: { key: { contains: "issn" } } });
console.log("Removed ISSN site-content keys:", del.count);

const relabel = [
  ["ResearchGate", "Preprint (ResearchGate)"],
  ["J. Positive School Psychology, Vol. 6, No. 12", "Journal of Positive School Psychology, Vol. 6, No. 12"],
  ["J. Intl. Security Studies, Vol. X, No. 1", "Author manuscript (2026)"],
  ["International Security Studies", "Author manuscript (2026)"],
];
for (const [from, to] of relabel) {
  const r = await prisma.paper.updateMany({ where: { journal: from, NOT: { type: "working" } }, data: { journal: to } });
  console.log(r.count ? "OK  " : "--  ", `"${from}" -> "${to}" (${r.count})`);
}

const rows = await prisma.paper.findMany({ where: { NOT: { type: "working" } }, select: { journal: true, title: true } });
console.log("\nOther publications now:");
for (const r of rows) console.log("-", r.journal, "|", r.title.slice(0, 60));
await prisma.$disconnect();
