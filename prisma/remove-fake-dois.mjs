import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const apply = process.argv.includes("--apply");
const rows = await prisma.paper.findMany({ where: { doi: { startsWith: "10.59461" } }, select: { id: true, title: true, doi: true } });
console.log(rows.length + " papers carry an unverified DOI:");
rows.forEach(r => console.log("-", r.doi, "|", r.title));
if (apply && rows.length) {
  const res = await prisma.paper.updateMany({ where: { doi: { startsWith: "10.59461" } }, data: { doi: null } });
  console.log("Cleared DOI on " + res.count + " papers.");
} else if (!apply) {
  console.log("Dry run only. Re-run with --apply to clear them.");
}
await prisma.$disconnect();
