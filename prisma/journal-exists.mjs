// Updates the homepage About texts to say the journal exists (Vol. 1, Issue 1 published).
//   node prisma/journal-exists.mjs
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const texts = {
  "about_mission": "The Geo-Strategic Studies Organisation (GSSO) is an independent research institution and the publisher of the GSSO Journal of International Security Studies, a peer-reviewed, open-access journal in international relations, strategic studies, nuclear deterrence, geopolitics, and peace. We bridge academic research with policy-relevant analysis.",
  "about_journal": "The GSSO Journal of International Security Studies publishes original, peer-reviewed research papers, policy briefs, and strategic commentaries. Vol. 1, Issue 1 appeared in 2026. All new submissions undergo double-blind peer review."
};
for (const [key, value] of Object.entries(texts)) {
  await prisma.siteContent.upsert({ where: { key }, update: { value }, create: { key, value } });
  console.log("OK", key);
}
await prisma.$disconnect();
