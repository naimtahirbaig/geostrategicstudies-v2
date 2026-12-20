// Saves the Zenodo DOIs (prisma/zenodo-dois.json) into the database, matching papers by title.
// Run ONLY after the Zenodo records are published.   node prisma/apply-zenodo-dois.mjs
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
const prisma = new PrismaClient();
const list = JSON.parse(fs.readFileSync("prisma/zenodo-dois.json", "utf8"));
for (const x of list) {
  const r = await prisma.paper.updateMany({ where: { title: x.title }, data: { doi: x.doi } });
  console.log(r.count ? "ok  " : "MISS", x.doi, "|", x.title);
}
await prisma.$disconnect();
