// Upload GSSO Peer Reviewed Series papers to Zenodo and store the real DOIs in the database.
//   node prisma/zenodo-publish.mjs            -> dry run (prints what would be uploaded)
//   node prisma/zenodo-publish.mjs --draft    -> creates UNPUBLISHED drafts on Zenodo (reversible)
//   node prisma/zenodo-publish.mjs --update-drafts -> rewrites the metadata of existing UNPUBLISHED drafts
//                                                     (listed in zenodo-drafts.json or zenodo-dois.json) to the current text
//   node prisma/zenodo-publish.mjs --publish  -> PUBLISHES the drafts (PERMANENT) and saves DOIs to the database
// Needs:  export ZENODO_TOKEN=...   (create at zenodo.org > Account > Applications; scopes: deposit:write, deposit:actions)
// Test first on the sandbox:  export ZENODO_BASE=https://sandbox.zenodo.org   (needs a separate sandbox token)
// Optional: ZENODO_COMMUNITY=<community-id>   PUBDATE=YYYY-MM-DD (default: today)
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();
const BASE = process.env.ZENODO_BASE || "https://zenodo.org";
const TOKEN = process.env.ZENODO_TOKEN;
const mode = process.argv.includes("--publish") ? "publish" : process.argv.includes("--update-drafts") ? "update" : process.argv.includes("--draft") ? "draft" : "dry";
// Already published on Zenodo under its own DOI: never upload or publish again (would create a duplicate DOI).
const ALREADY_PUBLISHED = { "The Madman or the Method?": "10.5281/zenodo.19533521" };
const alreadyPublished = t => Object.keys(ALREADY_PUBLISHED).find(k => t.startsWith(k));
const STATE = "prisma/zenodo-drafts.json";
const SITE = "https://www.geostrategicstudies.org";
const pubdate = process.env.PUBDATE || new Date().toISOString().slice(0, 10);

function creators(authors) {
  return authors.split(/;|\band\b|&/i).map(a => a.trim()).filter(Boolean).map(a => {
    const n = a.replace(/^(Dr|Prof|Professor|Mr|Ms|Mrs)\.?\s+/i, "").trim();
    const parts = n.split(/\s+/);
    return { name: parts.length > 1 ? parts[parts.length - 1] + ", " + parts.slice(0, -1).join(" ") : n };
  });
}
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function metadata(p) {
  const m = {
    upload_type: "publication", publication_type: "article",
    title: p.title, creators: creators(p.authors),
    description: "<p>" + esc(p.abstract).replace(/\n+/g, "</p><p>") + "</p><p>Published by the Geo-Strategic Studies Organisation (GSSO), GSSO Peer Reviewed Series, 2026. This paper has been peer reviewed.</p>",
    access_right: "open", license: "cc-by-4.0", publication_date: pubdate,
    keywords: (p.tags || "").split(",").map(t => t.trim()).filter(Boolean),
    related_identifiers: [{ identifier: SITE + "/papers/" + p.id, relation: "isIdenticalTo", scheme: "url" }],
    imprint_publisher: "Geo-Strategic Studies Organisation"
  };
  if (!m.keywords.length) delete m.keywords;
  if (process.env.ZENODO_COMMUNITY) m.communities = [{ identifier: process.env.ZENODO_COMMUNITY }];
  return m;
}
async function api(method, url, body, raw) {
  const r = await fetch(url, { method, headers: { Authorization: "Bearer " + TOKEN, ...(raw ? {} : body ? { "Content-Type": "application/json" } : {}) }, body: raw ? body : body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  if (!r.ok) throw new Error(method + " " + url + " -> " + r.status + " " + text.slice(0, 400));
  return text ? JSON.parse(text) : {};
}

const papers = (await prisma.paper.findMany({ where: { url: { startsWith: "/papers-pdf/" } }, orderBy: { createdAt: "asc" } }))
  .filter(p => { const k = alreadyPublished(p.title); if (k) console.log("skip (already on Zenodo as " + ALREADY_PUBLISHED[k] + "):", p.title); return !k; });

// Build the drafts state from zenodo-dois.json if zenodo-drafts.json is missing (matching papers by title).
function loadState() {
  if (fs.existsSync(STATE)) return JSON.parse(fs.readFileSync(STATE, "utf8"));
  const state = {};
  if (fs.existsSync("prisma/zenodo-dois.json")) {
    for (const x of JSON.parse(fs.readFileSync("prisma/zenodo-dois.json", "utf8"))) {
      const p = papers.find(p => p.title === x.title);
      if (p) state[p.id] = { depositionId: x.depositionId, doi: x.doi, title: x.title };
    }
  }
  return state;
}
console.log(papers.length + " papers with a PDF found. Target: " + BASE + "  mode: " + mode);

if (mode === "dry") {
  for (const p of papers) {
    const f = path.join("public", p.url);
    console.log("-", p.title, "|", p.authors, "|", fs.existsSync(f) ? "PDF ok" : "PDF MISSING", "|", JSON.stringify(creators(p.authors)));
  }
  console.log("\nDry run only. Check the author names above, then run with --draft.");
} else {
  if (!TOKEN) { console.error("Set ZENODO_TOKEN first (export ZENODO_TOKEN=...)"); process.exit(1); }
  if (mode === "update") {
    const state = loadState();
    for (const p of papers) {
      const d = state[p.id];
      if (!d) { console.log("no draft, skipped:", p.title); continue; }
      if (d.published) { console.log("already published, not changed:", p.title); continue; }
      await api("PUT", BASE + "/api/deposit/depositions/" + d.depositionId, { metadata: metadata(p) });
      console.log("updated draft:", p.title, "->", BASE + "/uploads/" + d.depositionId);
    }
    fs.writeFileSync(STATE, JSON.stringify(state, null, 2));
    console.log("\nDrafts updated. Review them on Zenodo (links above). Nothing is public yet.");
  } else if (mode === "draft") {
    const state = loadState(); // includes drafts from zenodo-dois.json, so they are not created twice
    for (const p of papers) {
      if (state[p.id]) { console.log("skip (draft exists):", p.title); continue; }
      const file = path.join("public", p.url);
      if (!fs.existsSync(file)) { console.log("MISSING PDF, skipped:", p.title); continue; }
      const dep = await api("POST", BASE + "/api/deposit/depositions", {});
      await api("PUT", dep.links.bucket + "/" + encodeURIComponent(path.basename(p.url)), fs.readFileSync(file), true);
      const upd = await api("PUT", dep.links.self, { metadata: metadata(p) });
      state[p.id] = { depositionId: dep.id, doi: upd.metadata?.prereserve_doi?.doi || null, html: dep.links.html, title: p.title };
      fs.writeFileSync(STATE, JSON.stringify(state, null, 2));
      console.log("draft:", p.title, "->", state[p.id].doi, state[p.id].html);
    }
    console.log("\nDrafts saved to " + STATE + ". Review them on Zenodo (links above). Nothing is public yet.");
  } else {
    const state = loadState();
    for (const p of papers) {
      const d = state[p.id];
      if (!d) { console.log("no draft, skipped:", p.title); continue; }
      if (d.published) { console.log("already published:", p.title, d.doi); continue; }
      const pub = await api("POST", BASE + "/api/deposit/depositions/" + d.depositionId + "/actions/publish");
      d.doi = pub.doi; d.published = true;
      fs.writeFileSync(STATE, JSON.stringify(state, null, 2));
      if (BASE.includes("sandbox")) { console.log("sandbox: DOI NOT saved to the database (test DOI only):", pub.doi); continue; }
      await prisma.paper.update({ where: { id: p.id }, data: { doi: pub.doi } });
      console.log("published:", p.title, "->", pub.doi);
    }
  }
}
await prisma.$disconnect();
