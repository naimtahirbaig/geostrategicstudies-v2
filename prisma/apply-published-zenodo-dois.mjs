// Saves the published Zenodo DOIs of the 11 GSSO Peer Reviewed Series papers (all checked live on Zenodo, 20 Dec 2026).
//   node prisma/apply-published-zenodo-dois.mjs
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const published = [
  { titleStartsWith: "The Madman or the Method?", doi: "10.5281/zenodo.19533521" },
  { titleStartsWith: "Digital Westphalia:", doi: "10.5281/zenodo.25438936" },
  { titleStartsWith: "The Geology of Power:", doi: "10.5281/zenodo.25438947" },
  { titleStartsWith: "The Conscription Renaissance:", doi: "10.5281/zenodo.25438949" },
  { titleStartsWith: "The Escalation Cascade:", doi: "10.5281/zenodo.25438954" },
  { titleStartsWith: "The Fiscal Foundations of Power:", doi: "10.5281/zenodo.25438957" },
  { titleStartsWith: "Orbital Deterrence:", doi: "10.5281/zenodo.25438961" },
  { titleStartsWith: "The Deepfake Doctrine:", doi: "10.5281/zenodo.25438963" },
  { titleStartsWith: "The Burning Front:", doi: "10.5281/zenodo.25438965" },
  { titleStartsWith: "The Second Nuclear Age:", doi: "10.5281/zenodo.25438971" },
  { titleStartsWith: "The New Non-Alignment:", doi: "10.5281/zenodo.25438983" },
];

for (const x of published) {
  const r = await prisma.paper.updateMany({ where: { title: { startsWith: x.titleStartsWith } }, data: { doi: x.doi } });
  console.log(r.count ? "set " : "MISS", x.doi, "|", x.titleStartsWith, "(" + r.count + " paper)");
}

console.log("\nCurrent DOIs of all papers:");
const rows = await prisma.paper.findMany({ select: { title: true, doi: true }, orderBy: { createdAt: "asc" } });
for (const r of rows) console.log("-", r.doi || "(none)", "|", r.title.slice(0, 70));
await prisma.$disconnect();
