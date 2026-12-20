// Sets the official journal title on the 11 series papers and in site content.
//   node prisma/journal-title.mjs
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const TITLE = "GSSO Journal of International Security Studies";

const r = await prisma.paper.updateMany({ where: { type: "working" }, data: { journal: TITLE + ", Vol. 1, Issue 1 (2026)" } });
console.log("Series papers relabelled:", r.count, "(expected 11)");

await prisma.siteContent.upsert({ where: { key: "journal_name" }, update: { value: TITLE }, create: { key: "journal_name", value: TITLE } });
console.log("journal_name set");
await prisma.$disconnect();
