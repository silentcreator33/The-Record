// build-pages.mjs — gives every verified case in the archive a plain page of its own, so
// search engines and other readers that do not run scripts can find and read it.
//
// The archive itself (index.html) is not changed in what it shows. This reads its DATA list
// and writes:
//   file/<slug>.html   one page per case in Tiers I to IV (the same text the dossier shows)
//   file/index.html    a plain list of all of them
//   sitemap.xml        the front page, the list and every case page
// Tier V (claims) and the Voice files are deliberately left out of all three.
//
// Run:  node tools/build-pages.mjs        (a GitHub Action runs it after every change to index.html)
// No dependencies. The output is the same every time for the same index.html.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://silentcreator33.github.io/The-Record/";
const TIERS = { 1: "Tier I — On the record", 2: "Tier II — Documented but contested", 3: "Tier III — Partial / unresolved", 4: "Tier IV — Trail destroyed or sealed" };

export const slugOf = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Reads `const DATA = [ ... ];` as data without running it as code.
export function readData(html) {
  const start = html.indexOf("const DATA = [");
  if (start < 0) throw new Error("DATA list not found in index.html");
  let i = html.indexOf("[", start), out = "", depth = 0;
  for (; i < html.length; i++) {
    const c = html[i];
    if (c === '"' || c === "'" || c === "`") {
      let s = "", j = i + 1;
      for (; j < html.length && html[j] !== c; j++) {
        if (html[j] === "\\") { const n = html[++j]; s += n === "n" ? "\n" : n === "t" ? "\t" : n === "u" ? String.fromCharCode(parseInt(html.substr((j += 4) - 3, 4), 16)) : n; }
        else s += html[j];
      }
      if (c === "`" && s.includes("${")) throw new Error("DATA holds code, not just data");
      out += JSON.stringify(s); i = j; continue;
    }
    if (c === "/" && html[i + 1] === "/") { while (i < html.length && html[i] !== "\n") i++; continue; }
    if (c === "/" && html[i + 1] === "*") { i = html.indexOf("*/", i) + 1; continue; }
    if (c === "[" || c === "{") depth++;
    if (c === "]" || c === "}") { depth--; out = out.replace(/,\s*$/, ""); }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i; while (/[\w$]/.test(html[j])) j++;
      const word = html.slice(i, j);
      if (/^\s*:/.test(html.slice(j, j + 20))) out += JSON.stringify(word);
      else if (word === "true" || word === "false" || word === "null") out += word;
      else throw new Error(`DATA holds code, not just data (near "${word}")`);
      i = j - 1; continue;
    }
    out += c;
    if (depth === 0) break;
  }
  return JSON.parse(out);
}

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const short = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); if (s.length <= n) return s; const cut = s.slice(0, n - 1).replace(/\s+\S*$/, ""); return cut + "…"; };
const okUrl = (u) => /^https?:\/\//i.test(String(u || ""));

const STYLE = `:root{--paper:#e8e3d7;--paper-2:#ddd6c6;--ink:#1c1a16;--ink-soft:#4a463d;--stamp:#a6271d;--t2:#9a6b12;--t3:#5d6168;--t4:#3f3a6e;--rule:#bdb5a2}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--paper);color:var(--ink);font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;line-height:1.6}
main,header,footer{max-width:46rem;margin:0 auto;padding:0 22px}
header{padding-top:28px;padding-bottom:14px;border-bottom:3px double var(--ink)}
header a{color:var(--ink);text-decoration:none;font-weight:700;letter-spacing:.08em}
main{padding-top:26px;padding-bottom:30px}
h1{font-size:1.9rem;line-height:1.2;margin:10px 0 6px}
h2{font-size:1.02rem;margin:26px 0 6px;color:var(--ink-soft)}
p{margin:0 0 10px}
.tier{display:inline-block;font:700 .82rem/1 ui-monospace,Menlo,Consolas,monospace;padding:5px 8px;border:2px solid var(--stamp);color:var(--stamp)}
.t2{border-color:var(--t2);color:var(--t2)}.t3{border-color:var(--t3);color:var(--t3)}.t4{border-color:var(--t4);color:var(--t4)}
.cat{color:var(--ink-soft);margin-left:10px}
ul{padding-left:1.2rem;margin:0 0 10px}
li{margin:4px 0}
a{color:var(--stamp)}
.open{display:inline-block;margin-top:22px;padding:10px 14px;border:2px solid var(--ink);color:var(--ink);text-decoration:none;font-weight:700}
footer{padding-top:16px;padding-bottom:40px;border-top:1px solid var(--rule);color:var(--ink-soft);font-size:.92rem}
.list li{margin:6px 0}`;
const COUNTER = `<script data-goatcounter="https://therecord.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>`;

const page = ({ title, desc, url, body, ld }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${esc(url)}">
<meta property="og:site_name" content="The Record">
<meta name="twitter:card" content="summary">
<style>${STYLE}</style>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n` : ""}</head>
<body>
<header><a href="../index.html">THE RECORD</a> — what they said vs. what the documents showed</header>
${body}
<footer>This page is one file from <a href="../index.html">The Record</a>, an archive of cases where an official account was later contradicted by the documents. Each case names the trail that proved it. <a href="index.html">All files as plain pages</a>.</footer>
${COUNTER}
</body>
</html>
`;

function casePage(d, all) {
  const slug = slugOf(d.title), url = `${BASE}file/${slug}.html`;
  const docs = (Array.isArray(d.docs) ? d.docs : []).filter((x) => x && okUrl(x.u));
  const related = all.filter((o) => o !== d && o.cat === d.cat).sort((a, b) => Math.abs(a.shownYear - d.shownYear) - Math.abs(b.shownYear - d.shownYear) || a.title.localeCompare(b.title)).slice(0, 6);
  const body = `<main>
<p><span class="tier t${d.tier}">${esc(TIERS[d.tier])}</span><span class="cat">${esc(d.cat)}</span></p>
<h1>${esc(d.title)}</h1>
<h2>They said (${esc(d.saidYear)})</h2>
<p>${esc(d.said)}</p>
<h2>The record shows (${esc(d.shownYear)})</h2>
<p>${esc(d.shown)}</p>
<h2>How it surfaced</h2>
<p>${esc(d.how)}</p>
${d.deep ? `<h2>In more detail</h2>\n<p>${esc(d.deep)}</p>\n` : ""}${d.source ? `<h2>Source</h2>\n<p>${esc(d.source)}</p>\n` : ""}${docs.length ? `<h2>Documents</h2>\n<ul>\n${docs.map((x) => `<li><a href="${esc(x.u)}" rel="noopener">${esc(x.t || x.u)}</a></li>`).join("\n")}\n</ul>\n` : ""}<a class="open" href="../index.html#file/${slug}">Open this file in the full archive</a>
${related.length ? `<h2>More in ${esc(d.cat)}</h2>\n<ul>\n${related.map((o) => `<li><a href="${slugOf(o.title)}.html">${esc(o.title)}</a> (${esc(o.saidYear)} → ${esc(o.shownYear)})</li>`).join("\n")}\n</ul>\n` : ""}</main>`;
  return page({
    title: `${d.title} — The Record`, desc: short(`${d.shown} How it surfaced: ${d.how}`, 158), url, body,
    ld: { "@context": "https://schema.org", "@type": "Article", headline: short(d.title, 110), description: short(d.shown, 300), url, isPartOf: { "@type": "WebSite", name: "The Record", url: BASE }, about: d.cat },
  });
}

function listPage(cases) {
  const body = `<main>
<h1>Every file, as a plain page</h1>
<p>${cases.length} cases where an official account was later contradicted by the documents, sorted by how strong the proof is. For search, filters and the full dossiers, use <a href="../index.html">the archive</a>.</p>
${[1, 2, 3, 4].map((t) => { const rows = cases.filter((d) => d.tier === t).sort((a, b) => a.title.localeCompare(b.title)); return rows.length ? `<h2>${esc(TIERS[t])} (${rows.length})</h2>\n<ul class="list">\n${rows.map((d) => `<li><a href="${slugOf(d.title)}.html">${esc(d.title)}</a> — said ${esc(d.saidYear)}, shown ${esc(d.shownYear)}</li>`).join("\n")}\n</ul>` : ""; }).join("\n")}
</main>`;
  return page({ title: "Every file as a plain page — The Record", desc: `All ${cases.length} verified cases in The Record, each on its own page: what was said, what the record showed, and how it surfaced.`, url: `${BASE}file/`, body });
}

export function build(indexHtml) {
  const data = readData(indexHtml);
  const cases = data.filter((d) => d && [1, 2, 3, 4].includes(d.tier) && d.title && d.said && d.shown && slugOf(d.title));
  const slugs = cases.map((d) => slugOf(d.title));
  const dupe = slugs.find((s, i) => slugs.indexOf(s) !== i);
  if (dupe) throw new Error(`Two cases would share the page name "${dupe}": change one title.`);
  const files = new Map(cases.map((d) => [`file/${slugOf(d.title)}.html`, casePage(d, cases)]));
  files.set("file/index.html", listPage(cases));
  const urls = [BASE, `${BASE}file/`, ...slugs.sort().map((s) => `${BASE}file/${s}.html`)];
  files.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
  return { files, cases: cases.length, skipped: data.length - cases.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { files, cases, skipped } = build(fs.readFileSync(path.join(ROOT, "index.html"), "utf8"));
  fs.mkdirSync(path.join(ROOT, "file"), { recursive: true });
  // Pages for cases that were removed or renamed are taken away.
  for (const f of fs.readdirSync(path.join(ROOT, "file"))) if (f.endsWith(".html") && !files.has(`file/${f}`)) fs.unlinkSync(path.join(ROOT, "file", f));
  let changed = 0;
  for (const [name, text] of files) {
    const p = path.join(ROOT, name);
    if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== text) { fs.writeFileSync(p, text); changed++; }
  }
  console.log(`${cases} case pages (Tier V and anything incomplete left out: ${skipped}); ${changed} file${changed === 1 ? "" : "s"} written or updated.`);
}
