import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const origin = 'https://nexaplexwebhub.com';
const prefix = '/nexaplex-website-test/production-preview';
const target = 'dist/production-preview';
const pinned = '/assets/index-Dj96sPtW.js';
const digest = '74eab680ed9a5327ae808532c3e78e51eb7ce787d132ce891125307397d0c4bd';
async function read(path) {
  const res = await fetch(origin + path, {signal: AbortSignal.timeout(15000)});
  if (!res.ok) throw new Error('Snapshot download returned ' + res.status + ': ' + path);
  return res.text();
}
function once(source, old, next) {
  if (source.split(old).length !== 2) throw new Error('Snapshot anchor changed: ' + old);
  return source.replace(old, () => next);
}
const [live, js] = await Promise.all([read('/'), read(pinned)]);
console.log('Snapshot digest', createHash('sha256').update(js).digest('hex'));
for(const pattern of [/.{0,66}basename:a,children:.{0,30}/g,/.{0,22}includes\("15-minute fit call"\).{0,48}/g,/.{0,30}2026-12-31T00.{0,70}/g,/.{0,30}get back to you\..{0,24}/g,/.{0,24}fetch\("\/api\/inquiries".{0,18}/g]) console.log('Anchor',js.match(pattern)?.slice(-2));
if (createHash('sha256').update(js).digest('hex') !== digest) throw new Error('Live bundle differs from the verified snapshot.');
let bundle = once(js, 'const a="/".replace(/\\/$/,"")||"/";return y.jsx(SY,{basename:a', 'const a=' + JSON.stringify(prefix) + ';return y.jsx(SY,{basename:a');
bundle = once(bundle, 'fetch("/api/inquiries",', 'globalThis.__nexaMockInquiry("/api/inquiries",');
bundle = once(bundle, 'p.title.includes("15-minute fit call")&&y.jsx("a",{href:VY', 'y.jsx("a",{href:' + JSON.stringify(prefix + '/book/'));
bundle = once(bundle, 'will review your inquiry and get back to you.', 'will review your inquiry and get back to you. Booking a call is optional.');
bundle = bundle.replaceAll('href:"/book"', 'href:' + JSON.stringify(prefix + '/book/'));
bundle = bundle.replaceAll('index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1', 'noindex,nofollow,noarchive');
bundle = bundle.replace(/(["'\x60])\/(images|assets)\//g, '$1' + origin + '/$2/');
// Apply the January offer to the isolated preview only.
const newYearCopy = [
  [
    "Year-End Microsoft 365 Review",
    "2027 Microsoft 365 Review"
  ],
  [
    "Start with a free 15-minute call",
    "Book a free 15-minute call"
  ],
  [
    "Start January knowing what to fix first.",
    "Start 2027 with a clear plan for SharePoint."
  ],
  [
    "Approvals stuck in email? Documents hard to find? Get a focused review of one SharePoint site or workflow and a short action plan with three prioritized improvements.",
    "Are approvals stuck in email or documents hard to find? I’ll review one SharePoint site or workflow and give you three practical improvements, ranked by priority."
  ],
  [
    "The review is a paid service. Start with a free 15-minute call to discuss your goals. We’ll agree on the review’s scope and fee before work begins.",
    "The 15-minute call is free. The review is a paid service, and we’ll agree on the scope and fee before work begins."
  ],
  [
    "Book by December 31, 2026",
    "Now booking for January 2027"
  ],
  [
    "❄",
    "✦"
  ]
];
for (const [before, after] of newYearCopy) {
  bundle = bundle.replaceAll(before, after);
}
bundle = bundle.replaceAll('\\u2744', '✦');
const styles = [...live.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)].map(m => m[0]).join('\n')
  .replace(/url\(\s*(["']?)\/(images|assets)\//gi, 'url($1' + origin + '/$2/');
if (styles.length < 1000) throw new Error('Cannot find live styles');
const runtime = String.raw`
globalThis.__nexaMockInquiry = async function(path, req) {
  if (path !== "/api/inquiries" || req.method !== "POST") throw new Error("Only simulated inquiries are allowed");
  const id = JSON.parse(req.body).requestId;
  if (typeof id !== "string") throw new Error("Missing test receipt ID");
  await new Promise(resolve => setTimeout(resolve, 480));
  if (new URLSearchParams(location.search).get("result") === "error") return new Response("", {status: 503});
  return new Response(JSON.stringify({ok:true, receiptId:id}) + "\n", {headers:{"Content-Type":"application/x-ndjson"}});
};
document.addEventListener("click", function (e) {
  const a = e.target.closest?.("a[href]");
  if (!a) return;
  const url = new URL(a.href);
  if (url.hostname === 'calendly.com' && url.pathname === '/shital-nexaplexwebhub/discovery-call') {
    e.preventDefault();
    location.assign('/nexaplex-website-test/production-preview/book/');
    return;
  }
  if (["mailto:", "tel:"].includes(url.protocol) || /(^|\.)stripe\.com$|(^|\.)calendly\.com$|(^|\.)office\.com$/.test(url.hostname)) {
    e.preventDefault();
    document.querySelector("#staging-status").textContent = "This action is disabled in staging.";
  }
});
`;
const head = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><meta http-equiv="Content-Security-Policy" content="connect-src &apos;none&apos;; form-action &apos;none&apos;; object-src &apos;none&apos;; base-uri &apos;none&apos;"><title>NexaPlex staging</title><script src="https://cdn.tailwindcss.com"></script><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">' + styles + '</head>';
const banner = '<aside aria-label="Test environment" style="position:fixed;z-index:2147483647;bottom:0;right:0;padding:.55rem .8rem;border-radius:.4rem 0 0 0;background:#071521;color:#fff;font:600 12px system-ui">STAGING ONLY · Use sample details <span id="staging-status" role="status"></span></aside>';
const page = head + '<body class="bg-slate-50 text-slate-900"><div id="root"></div>' + banner + '<script>' + runtime + '</script><script type="module" src="' + prefix + '/snapshot.js?v=january27"></script><script defer src="/nexaplex-website-test/new-year-auto.js?v=sparkle2"></script></body></html>';
const routes = ['', 'about', 'solutions', 'services', 'case-studies', 'portfolio', 'packages', 'contact', 'privacy-policy', 'terms-conditions', ...['sharepoint','m365-automation','microsoft-365-governance-security','microsoft-365-managed-services','microsoft-teams-governance','microsoft-365-business-applications','microsoft-365-migration-services','business-process-optimization'].map(x=>'services/'+x)];
await Promise.all(routes.map(async route => {
  const dir = join(target, route); await mkdir(dir,{recursive:true}); await writeFile(join(dir,'index.html'),page);
}));
await writeFile(join(target,'snapshot.js'),bundle);
await mkdir(join(target,'book'),{recursive:true});
await writeFile(join(target,'book','index.html'),head+'<body class="p-8"><main class="mx-auto max-w-xl"><h1 class="text-3xl font-bold">Discovery call link works</h1><p class="mt-4">In production, this opens Calendly. This staging page never creates a booking.</p><p class="mt-5"><a class="underline" href="'+prefix+'/contact/">Back to the staging contact form</a></p></main></body></html>');
console.log('Verified live snapshot mirrored to staging. Requests and booking disabled.');
