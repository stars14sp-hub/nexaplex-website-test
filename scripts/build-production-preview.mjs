import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const origin = 'https://nexaplexwebhub.com';
const prefix = '/nexaplex-website-test/production-preview';
const target = 'dist/production-preview';
const pinned = '/assets/index-Dj96sPtW.js';
const digest = 'ee84c8e85a6b5cfce104a3fe217d2168df47c857f2bb5705ba9e775f009ae07d';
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
if (createHash('sha256').update(js).digest('hex') !== digest) throw new Error('Live bundle differs from the verified snapshot.');
const router = '"/".replace(/\\/$/,"")||"/"';
if (!js.includes(router)) console.log('Router context', js.match(/.{0,100}basename:.{0,45}/g)?.slice(-3));
let bundle = once(js,router,JSON.stringify(prefix));
bundle = once(bundle, 'fetch("/api/inquiries",', 'globalThis.__nexaMockInquiry("/api/inquiries",');
bundle = once(bundle, 'y.title.includes("15-minute fit call")&&x.jsx("a",{href:jQ', 'x.jsx("a",{href:' + JSON.stringify(prefix + '/book/'));
bundle = once(bundle, 'will review your inquiry and get back to you.', 'will review your inquiry and get back to you. Booking a call is optional.');
bundle = bundle.replaceAll('href:"/book"', 'href:' + JSON.stringify(prefix + '/book/'));
bundle = bundle.replaceAll('index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1', 'noindex,nofollow,noarchive');
bundle = bundle.replace(/(["'\x60])\/(images|assets)\//g, '$1' + origin + '/$2/');
// Keep the staging January copy and let the standalone preview handle the globe.
bundle = once(bundle,'2026-12-31T00:00:00-06:00','2020-12-31T00:00:00-06:00');
bundle = once(bundle,'2027-01-04T00:00:00-06:00','2021-01-04T00:00:00-06:00');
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
const page = head + '<body class="bg-slate-50 text-slate-900"><div id="root"></div>' + banner + '<script>' + runtime + '</script><script type="module" src="' + prefix + '/snapshot.js?v=hero27"></script><script defer src="/nexaplex-website-test/hero-carousel.js?v=wide2"></script><script defer src="/nexaplex-website-test/hero-compare.js"></script><script defer src="/nexaplex-website-test/new-year-auto.js?v=hero27"></script></body></html>';
const routes = ['', 'about', 'solutions', 'services', 'case-studies', 'portfolio', 'packages', 'contact', 'privacy-policy', 'terms-conditions', ...['sharepoint','m365-automation','microsoft-365-governance-security','microsoft-365-managed-services','microsoft-teams-governance','microsoft-365-business-applications','microsoft-365-migration-services','business-process-optimization'].map(x=>'services/'+x)];
await Promise.all(routes.map(async route => {
  const dir = join(target, route); await mkdir(dir,{recursive:true}); await writeFile(join(dir,'index.html'),page);
}));
await writeFile(join(target,'snapshot.js'),bundle);
await mkdir(join(target,'book'),{recursive:true});
await writeFile(join(target,'book','index.html'),head+'<body class="p-8"><main class="mx-auto max-w-xl"><h1 class="text-3xl font-bold">Discovery call link works</h1><p class="mt-4">In production, this opens Calendly. This staging page never creates a booking.</p><p class="mt-5"><a class="underline" href="'+prefix+'/contact/">Back to the staging contact form</a></p></main></body></html>');
console.log('Verified live snapshot mirrored to staging. Requests and booking disabled.');
