// 世界新聞台收集程式。用法：node collect.mjs
// 只用 Node 內置功能（22.21 或以上）。輸出 site/data.json。
import { FEEDS, identify } from './sources.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { OPINION, CATEGORIES, PLACES, severity, deathPoints, levelOf } from './rules.mjs';

const dir = new URL('./', import.meta.url), OUT = new URL('site/data.json', dir);
const readJson = async (u, d) => { try { return JSON.parse(await readFile(u, 'utf8')); } catch { return d; } };
const seedArg = process.argv.indexOf('--seed'), seedFile = seedArg > 0 ? process.argv[seedArg + 1] : null;
const now = Date.now(), H = 36e5, status = [];

// ---------- 讀取 ----------
async function get(url, json, again) {
  const r = await fetch(url, { headers: { 'user-agent': 'news-desk/1.0' }, signal: AbortSignal.timeout(15000) });
  if (!again && (r.status === 429 || r.status >= 500)) { await new Promise(f => setTimeout(f, 3000 + Math.random() * 3000)); return get(url, json, true); }
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return json ? r.json() : r.text();
}
async function source(name, jobs, fn, emptyOk) {
  if (seedFile) { status.push({ name, ok: false, count: 0, note: '未駁通' }); return []; }
  const res = await Promise.allSettled(jobs.map(fn)), ok = res.filter(r => r.status === 'fulfilled');
  const out = ok.flatMap(r => r.value), bad = res.find(r => r.status === 'rejected');
  status.push({ name, ok: out.length > 0 || (!bad && (emptyOk || ['GDACS', 'WHO', '聯合國新聞'].includes(name))), count: out.length, note: bad ? `${res.length - ok.length}/${res.length} 失敗：${bad.reason.message}` : '' });
  return out;
}
const ent = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`)); return m ? ent(m[1]).trim() : ''; };
const strip = s => ent(ent(s)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const itemsOf = xml => xml.match(/<item[\s>][\s\S]*?<\/item>/g) ?? [];
const zhRe = /[\u4e00-\u9fff]/, langOf = t => zhRe.test(t) ? 'zh' : 'en';
const https = u => /^https:\/\//.test(u) ? u : u.replace(/^http:/, 'https:');

const BBC = ['world', 'world/asia', 'world/africa', 'world/europe', 'world/latin_america', 'world/middle_east', 'world/us_and_canada', 'business', 'technology', 'science_and_environment', 'health'];
const bbc = await source('BBC', [...BBC.map(p => `https://feeds.bbci.co.uk/news/${p}/rss.xml`), 'https://feeds.bbci.co.uk/zhongwen/trad/rss.xml'], async u =>
  itemsOf(await get(u)).map(x => ({ title: strip(tag(x, 'title')), url: https(tag(x, 'link')), summary: strip(tag(x, 'description')), source: 'BBC', time: Date.parse(tag(x, 'pubDate')) })));

const GN = [['zh-HK', 'HK', 'zh-Hant'], ['zh-TW', 'TW', 'zh-Hant'], ['en-US', 'US', 'en'], ['en-GB', 'GB', 'en'], ['en-IN', 'IN', 'en'], ['en-AU', 'AU', 'en'], ['en-SG', 'SG', 'en'], ['en-ZA', 'ZA', 'en']]
  .flatMap(([hl, gl, c]) => { const q = `?hl=${hl}&gl=${gl}&ceid=${gl}:${c}`; return ['', '/headlines/section/topic/WORLD'].map(p => `https://news.google.com/rss${p}${q}`); });
const google = await source('Google News', GN, async u => itemsOf(await get(u)).map(x => {
  const src = tag(x, 'source'), clean = (t, s) => s && t.endsWith(' - ' + s) ? t.slice(0, -s.length - 3) : t;
  const related = [...tag(x, 'description').matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>(?:&nbsp;|\s)*<font[^>]*>([\s\S]*?)<\/font>/g)].map(m => ({ url: https(ent(m[1])), title: strip(m[2]), source: strip(m[3]) }));
  return { title: clean(strip(tag(x, 'title')), src).replace(/\s*(\||- \d{8} -)\s*(國際|兩岸|即時|全球|財經|政治|要聞|生活).*$/, ''), url: https(tag(x, 'link')), source: src, time: Date.parse(tag(x, 'pubDate')), related };
}));

// 其他傳媒同官方機構：逐個來源記錄，壞咗一個唔影響其他
const feeds = (await Promise.all(FEEDS.map(([name, u]) => source(name, [u], async u => itemsOf(await get(u)).map(x => {
  let title = strip(tag(x, 'title')); if (/news\.google\.com/.test(u)) title = title.replace(/ - [^-]{2,30}$/, '');
  return { title, url: https(tag(x, 'link')), summary: /news\.google\.com/.test(u) ? '' : strip(tag(x, 'description')).slice(0, 280), source: name, time: Date.parse(tag(x, 'pubDate') || tag(x, 'dc:date')) };
}).filter(x => (name !== 'GDACS' || /^(orange|red)/i.test(x.title)) && now - x.time < 48 * H).slice(0, 40))))).flat();
const quakes = await source('USGS', ['https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson'], async u => (await get(u, true)).features.filter(f => f.properties.mag >= 5.5)
  .map(f => ({ title: `Magnitude ${f.properties.mag.toFixed(1)} earthquake: ${f.properties.place}`, zh: `${f.properties.mag.toFixed(1)} 級地震：${f.properties.place}`, url: f.properties.url, source: 'USGS', time: f.properties.time })), true);

const GEO = { HK: '香港', TW: '台灣', US: '美國', GB: '英國', JP: '日本', KR: '南韓', IN: '印度', AU: '澳洲', SG: '新加坡', CA: '加拿大', DE: '德國', FR: '法國', BR: '巴西', ZA: '南非' };
const trends = {};
await source('Google 熱搜', Object.keys(GEO), async g => {
  const rows = itemsOf(await get(`https://trends.google.com/trending/rss?geo=${g}`)).map(x => ({
    term: strip(tag(x, 'title')), traffic: tag(x, 'ht:approx_traffic'),
    news: (x.match(/<ht:news_item>[\s\S]*?<\/ht:news_item>/g) ?? []).map(n => ({ title: strip(tag(n, 'ht:news_item_title')), url: https(tag(n, 'ht:news_item_url')), source: strip(tag(n, 'ht:news_item_source')) })) }));
  const n = t => +t.replace(/[^\d]/g, '') || 0;
  trends[g] = rows.sort((a, b) => n(b.traffic) - n(a.traffic)).map((r, i) => ({ ...r, rank: i + 1 }));
  return rows;
});
const hn = await source('Hacker News', [1], async () => (await get(`https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=500&numericFilters=${encodeURIComponent(`created_at_i>${Math.floor(now / 1000) - 172800},points>9`)}`, true)).hits
  .map(h => ({ title: h.title, link: h.url || '', points: h.points, comments: h.num_comments, url: `https://news.ycombinator.com/item?id=${h.objectID}` })).sort((a, b) => b.points - a.points));
const M = 'https://mastodon.social', use = h => ({ uses: h.slice(0, 2).reduce((s, d) => s + +d.uses, 0), accounts: h.slice(0, 2).reduce((s, d) => s + +d.accounts, 0) });
const mLinks = await source('Mastodon 熱門連結', [0, 20, 40, 60], async o => (await get(`${M}/api/v1/trends/links?limit=20&offset=${o}`, true)).map(l => ({ title: l.title, url: l.url, ...use(l.history) })));
const mTags = await source('Mastodon 熱門標籤', [0, 20], async o => (await get(`${M}/api/v1/trends/tags?limit=20&offset=${o}`, true)).map(t => ({ tag: t.name, url: t.url, ...use(t.history) })));

// ---------- 相似度同合併 ----------
const zhMap = await readJson(new URL('zh.json', dir), {}); // 英文標題 → 繁中標題（人手或 Claude 補）
const ROUNDUP = /\b(in brief|world brief|news brief|roundup|top stories|headlines|newsletter|week in|year in review)\b|新聞簡報|晚間新聞|早報/i;
const STOP = new Set('the a an of in on at to for and or but with from by as is are was were be been has have had it its his her their this that after before over under into out up down off new says said say will would could may might not no who what why how when where which more than amid about against live updates update news video watch latest today year years day days first two three people us'.split(' '));
const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w;
function toks(t) {
  const o = new Set((t.toLowerCase().normalize('NFKD').replace(/['’]s\b/g, '').match(/[a-z0-9]+/g) ?? []).filter(w => w.length > 1 && !STOP.has(w)).map(stem));
  for (const run of t.match(/[\u4e00-\u9fff]+/g) ?? []) for (let i = 0; i < run.length - 1; i++) o.add(run.slice(i, i + 2));
  return o;
}
let raw = seedFile ? await readJson(new URL(seedFile, dir), []) : [...google, ...bbc, ...feeds, ...quakes];
raw = raw.filter(x => x.title && /^https:/.test(x.url)).map(x => ({ ...x, time: Number.isFinite(x.time) ? x.time : Date.parse(x.time) })).filter(x => Number.isFinite(x.time) && now - x.time < 72 * H && x.time < now + H);
const uniq = new Map(); for (const x of raw) if (!uniq.has(x.url)) uniq.set(x.url, x); raw = [...uniq.values()];
for (const x of raw) { x.v = [x.title, ...(x.related ?? []).slice(0, 5).map(r => r.title)].filter((t, i) => !i || !ROUNDUP.test(t)).map(toks); const z = zhMap[x.title] ?? x.zh; if (z) { x.zh = z; x.v.push(toks(z)); } }
const df = new Map(); let N = 0;
for (const x of raw) for (const v of x.v) { N++; for (const t of v) df.set(t, (df.get(t) ?? 0) + 1); }
const idf = t => Math.log(1 + N / (df.get(t) ?? 0.5));
const norms = new WeakMap(), norm = v => { let n = norms.get(v); if (!n) norms.set(v, n = Math.sqrt([...v].reduce((s, t) => s + idf(t) ** 2, 0)) || 1); return n; };
const sim = (a, b) => { let s = 0, n = 0; for (const t of a) if (b.has(t)) { s += idf(t) ** 2; n++; } return n < 2 ? 0 : s / (norm(a) * norm(b)); };
const best = (A, B) => Math.max(0, ...A.flatMap(a => B.map(b => sim(a, b))));
// 合併兩組報道：只靠一對標題相似唔夠，要大部分標題都似，免得一條「新聞簡報」將兩件事黐埋
const match = (A, B) => {
  const m = best(A, B); if (m < 0.35) return 0;
  const side = (P, Q) => P.filter(p => best([p], Q) >= 0.2).length / P.length;
  return side(A, B) >= 0.5 && side(B, A) >= 0.4 ? m : 0;
};
const clusters = [];
for (const x of raw.sort((a, b) => (b.related?.length ?? 0) - (a.related?.length ?? 0) || b.time - a.time)) {
  let top = null, s0 = +(process.env.SIM ?? 0.35);
  for (const c of clusters) { if (x.group && c.group === x.group) { top = c; break; } const s = match(x.v, c.v); if (s >= s0) { s0 = s; top = c; } }
  if (top) { top.items.push(x); if (top.v.length < 14) top.v.push(...x.v.slice(0, 3)); } else clusters.push({ group: x.group, v: [...x.v], items: [x] });
}

// ---------- 評分 ----------
const RULES = 2; // 改分級規則就加一，免得規則改動當成新聞升級
const got = await readJson(OUT, null), prev = got?.rules === RULES ? got : null, prevStories = (prev?.stories ?? []).map(s => ({ s, v: [toks(s.title)] })), taken = new Set();
const RANK = { official: 0, agency: 1, trusted: 2, other: 3, state: 4 };
const stories = clusters.map(c => {
  const seen = new Map();
  for (const l of c.items.flatMap(i => [{ title: i.title, url: i.url, source: i.source, time: i.time }, ...(i.related ?? [])])) if (l.source) { const id = identify(l.source); if (!seen.has(id.name)) seen.set(id.name, { ...l, source: id.name, tier: id.tier }); }
  const sources = [...seen.values()].sort((a, b) => RANK[a.tier] - RANK[b.tier]), text = c.items.map(i => i.title).join(' . '), n = sources.length, tv = [...c.v, ...sources.slice(0, 5).map(s => toks(s.title))];
  // 代表標題：同其他報道最似嗰條，盡量唔揀評論
  const sv0 = sources.map(x => toks(x.title)), central = i => sv0.slice(0, 20).reduce((a, v, k) => a + (k === i ? 0 : sim(sv0[i], v)), 0) - (OPINION.test(sources[i].title) ? 9 : 0) - (sources[i].title.length > 110 ? 1 : 0);
  const li = sources.map((_, i) => [central(i), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1], lead = { ...sources[li], zh: c.items.find(i => i.title === sources[li].title)?.zh ?? zhMap[sources[li].title] ?? sources.map(x => zhMap[x.title]).find(Boolean) };
  // 類型用中位數；死亡人數有三間或以上報道時要至少兩間提過，再取中位數，避免累計數字或離題標題拉高全單新聞
  const all = sources.map(x => severity(x.title)), sv = [...all].sort((a, b) => a.points - b.points), mid = sv[Math.floor((sv.length - 1) / 2)];
  const ds = [...all.map(x => x.deaths), ...(n < 3 ? c.items.map(i => severity(i.summary ?? '').deaths) : [])].filter(Boolean).sort((a, b) => a - b), dead = n >= 3 && ds.length < 2 ? 0 : ds[Math.floor(ds.length / 2)] ?? 0;
  const sev = { ...mid, deaths: dead, points: Math.min(55, Math.max(mid.points, mid.base + (dead ? deathPoints(dead) : 0))) };
  // 可信度：高 = 官方機構，或三間以上通訊社／主要傳媒；中 = 一至兩間；低 = 一間都冇
  const good = sources.filter(x => RANK[x.tier] <= 2).length, trust = sources.some(x => x.tier === 'official') || good >= 3 ? 'high' : good ? 'mid' : 'low';
  const coverage = Math.min(25, 25 * Math.log2(1 + good + (n - good) * 0.4) / Math.log2(21));
  const low = text.toLowerCase(), tr = [];
  for (const [geo, rows] of Object.entries(trends)) for (const r of rows) {
    const k = r.term.toLowerCase(), kt = [...toks(k)];
    const hit = (kt.length >= 2 && kt.every(t => tv.some(v => v.has(t)))) || (zhRe.test(k) && k.length >= 3 && low.includes(k)) || r.news.some(nw => best([toks(nw.title)], c.v) >= 0.45);
    if (hit) tr.push({ geo, term: r.term, traffic: r.traffic, rank: r.rank });
  }
  tr.sort((a, b) => a.rank - b.rank);
  const search = tr.length ? Math.min(10, (tr[0].rank <= 3 ? 7 : tr[0].rank <= 10 ? 5 : 3) + tr.length - 1) : 0;
  const pick = L => L.map(x => ({ x, s: x.title ? best([toks(x.title)], tv) : 0 })).filter(o => o.s >= 0.42).map(o => o.x);
  const h = pick(hn).sort((a, b) => b.points - a.points)[0], ml = pick(mLinks);
  const mast = ml.length ? { uses: ml.reduce((s, x) => s + x.uses, 0), accounts: ml.reduce((s, x) => s + x.accounts, 0), url: ml[0].url } : null;
  const social = Math.min(10, (h ? Math.min(6, 2 * Math.log10(h.points)) : 0) + (mast ? Math.min(7, 2.5 * Math.log10(1 + mast.uses)) : 0));
  const parts = { severity: Math.round(sev.points), coverage: Math.round(coverage), search, social: Math.round(social) };
  let score = parts.severity + parts.coverage + parts.search + parts.social; const opinion = OPINION.test(lead.title); if (sev.soft || opinion) score = Math.min(44, score);
  if (n === 1 && dead < 10) score = Math.min(44, score); // 得一個來源又冇大量死亡，最高黃色
  const held = score >= 62 && trust !== 'high' && good < 2; if (held) score = 61; // 未有兩間可信來源，唔可以變紅
  const count = f => sources.filter(x => f(x.title)).length, places = PLACES.map(p => ({ p, k: count(p.test) })).filter(o => o.k && o.k >= n / 4).sort((a, b) => b.k - a.k).map(o => o.p);
  const region = places.find(p => p.region !== '全球')?.region ?? places[0]?.region ?? '全球';
  const cat = CATEGORIES.map(([k, re]) => [k, sources.filter(x => CATEGORIES.find(([, r]) => r.test(x.title))?.[0] === k).length]).sort((a, b) => b[1] - a[1])[0];
  const time = Math.max(...c.items.map(i => i.time)), title = lead.title, zh = lead.zh ?? c.items.find(i => i.zh)?.zh ?? c.items.find(i => langOf(i.title) === 'zh')?.title ?? null;
  const old = prevStories.map(o => ({ o, s: best(o.v, tv) })).filter(o => o.s >= 0.4 && !taken.has(o.o.s.id)).sort((a, b) => b.s - a.s)[0]?.o.s; if (old) taken.add(old.id);
  const level = levelOf(score);
  // 級別變動保留六個鐘，等唔係成日開住頁嘅人都見到
  const change = old && old.level !== level ? { was: old.level, wasAt: now } : old?.was && old.was !== level && now - old.wasAt < 6 * H ? { was: old.was, wasAt: old.wasAt } : { was: null, wasAt: null };
  return { id: old?.id ?? createHash('sha1').update(lead.url).digest('hex').slice(0, 10), title, zh: langOf(title) === 'zh' ? null : zh, summary: c.items.find(i => i.summary)?.summary || '', lang: langOf(title), level, ...change, score, parts, why: sev.label, deaths: sev.deaths, soft: sev.soft, opinion,
    category: sev.soft ? '文娛體育' : cat[1] ? cat[0] : '其他', region, time, sourceCount: n, good, trust, held, sources: sources.slice(0, 16), trends: tr.slice(0, 6), hn: h ?? null, mastodon: mast, places: places.map(p => p.tag) };
}).sort((a, b) => b.score - a.score || b.time - a.time).filter((q => s => q[s.level]-- > 0)({ red: 60, orange: 90, yellow: 110, green: 80 }));

// ---------- 每單新聞嘅 hashtag：由 Mastodon 查真實用量 ----------
const cand = s => { const o = new Set(s.places.slice(0, 4)); if (s.lang === 'en') for (const m of s.title.slice(1).matchAll(/(?<=[a-z,] )([A-Z][a-z]{3,})(?: ([A-Z][a-z]{3,}))?/g)) o.add(m[1] + (m[2] ?? '')); for (const t of mTags) if (t.tag.length > 3 && s.title.toLowerCase().replace(/[^\w\u4e00-\u9fff]/g, '').includes(t.tag.toLowerCase())) o.add(t.tag); return [...o].slice(0, 6); };
const want = new Set(); for (const s of stories) { s.cand = cand(s); for (const t of s.cand) if (want.size < 160) want.add(t.toLowerCase()); }
const usage = new Map(), list = [...want];
await source('Hashtag 用量', [0, 1, 2, 3], async k => { const o = []; for (let i = k; i < list.length; i += 4) { try { const t = await get(`${M}/api/v1/tags/${encodeURIComponent(list[i])}`, true); usage.set(list[i], use(t.history)); o.push(1); } catch (e) { if (/429|40[13]/.test(e.message)) { if (!o.length) throw e; break; } } } return o; });
for (const s of stories) { s.hashtags = s.cand.map(t => ({ tag: t, ...(usage.get(t.toLowerCase()) ?? { uses: null, accounts: null }) })).filter(t => t.uses !== 0).sort((a, b) => (b.uses ?? -1) - (a.uses ?? -1)); delete s.cand; delete s.places; }

if (!stories.length) { console.error('冇收到新聞，保留舊資料', status); process.exit(1); }
await writeFile(OUT, JSON.stringify({ rules: RULES, generatedAt: now, seed: !!seedFile, status, geo: GEO, trends: Object.fromEntries(Object.entries(trends).map(([g, r]) => [g, r.slice(0, 20).map(({ news, ...x }) => ({ ...x, news: news.slice(0, 2) }))])), hn: hn.slice(0, 20), mastodonTags: mTags.sort((a, b) => b.uses - a.uses), mastodonLinks: mLinks.sort((a, b) => b.uses - a.uses).slice(0, 20), stories }));
const cnt = {}; for (const s of stories) cnt[s.level] = (cnt[s.level] ?? 0) + 1;
console.log(raw.length, '條 →', stories.length, '單', cnt); console.table(status);
console.log(stories.slice(0, +(process.env.SHOW ?? 25)).map(s => `${s.level} ${s.score} ${JSON.stringify(s.parts)} ${s.why}/${s.deaths} ${s.region}/${s.category} [${s.good}/${s.sourceCount} ${s.trust}] ${s.zh ?? s.title}`).join('\n'));
console.log('未有中文標題：\n' + stories.filter(s => !s.zh && s.lang === 'en').slice(0, 60).map(s => s.title).join('\n'));
if (process.env.DEBUG) console.log(Object.entries(trends).map(([g, r]) => g + ': ' + r.map(t => t.term + ' ' + t.traffic).join(', ')).join('\n'));
