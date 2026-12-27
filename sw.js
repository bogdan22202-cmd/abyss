// Игра хранится на телефоне целиком и открывается с него, без сети и без повторной загрузки.
// files.json (его пишет tools/files.js) перечисляет файлы и их контрольные суммы. После открытия меню
// js/update.js просит сверить список: скачиваются только изменённые файлы, каждый проверяется по сумме.
// Новая версия включается целиком, когда скачано всё, и действует со следующего запуска.
const CACHE = 'abyss-files', NET = 'abyss-net';
const ROOT = self.registration.scope, ACTIVE = ROOT + '__active';
const key = (path, hash) => ROOT + '__f/' + hash + '/' + path;
const lazy = path => /-3840\.webp$/.test(path);// картинки 4K: только по запросу, телефону не нужны
let act;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function active() {
  if (act === undefined) {
    const r = await (await caches.open(CACHE)).match(ACTIVE);
    act = r ? await r.json() : null;
  }
  return act;
}
async function sum(buf) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return Array.from(h.slice(0, 8), b => b.toString(16).padStart(2, '0')).join('');
}
async function keep(cache, path, hash, res) {
  const buf = await res.arrayBuffer();
  if (await sum(buf) !== hash) return false;
  await cache.put(key(path, hash), new Response(buf, {headers: {'content-type': res.headers.get('content-type') || 'application/octet-stream'}}));
  return true;
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || !req.url.startsWith(ROOT)) return;
  const path = decodeURIComponent(url.pathname.slice(new URL(ROOT).pathname.length)) || 'index.html';
  if (path === 'sw.js' || path === 'files.json') return;
  e.respondWith((async () => {
    const a = await active().catch(() => null), f = a && a.files[path];
    if (f) {
      const hit = await (await caches.open(CACHE)).match(key(path, f[0]));
      if (hit) return hit;
    }
    try {
      const res = await fetch(req, {cache: 'no-cache'});
      if (res.ok) {
        const copy = res.clone();
        if (f) e.waitUntil(caches.open(CACHE).then(c => keep(c, path, f[0], copy)).catch(() => {}));
        else if (!a) e.waitUntil(caches.open(NET).then(c => c.put(ROOT + path, copy)).catch(() => {}));
      }
      return res;
    } catch (err) {
      return await caches.match(ROOT + path) || await caches.match(req) || Response.error();
    }
  })());
});

let running = null;
self.addEventListener('message', e => {
  if (e.data !== 'sync') return;
  running = running || sync().catch(err => tell({t: 'fail', why: String(err && err.message || err)})).finally(() => { running = null; });
  e.waitUntil(running);
});
async function tell(msg) {
  for (const c of await self.clients.matchAll({includeUncontrolled: true})) c.postMessage(msg);
}
async function sync() {
  const old = await active(), res = await fetch(ROOT + 'files.json', {cache: 'no-store'});
  if (!res.ok) throw new Error('нет files.json');
  const list = await res.json();
  if (old && list.time <= old.time) return tell({t: 'same'});// сеть доставки может ненадолго отдать прошлый список
  const cache = await caches.open(CACHE), net = await caches.open(NET);
  const have = new Set((await cache.keys()).map(r => r.url));
  const url = (p, h) => new URL(key(p, h)).href;
  const todo = Object.keys(list.files).filter(p => !lazy(p) && !have.has(url(p, list.files[p][0])));
  const total = todo.reduce((n, p) => n + list.files[p][1], 0);
  let done = 0, said = 0;
  const one = async path => {
    const [hash, size] = list.files[path], mine = await net.match(ROOT + path);
    let ok = mine && await keep(cache, path, hash, mine);
    for (const mode of ['no-cache', 'reload']) {
      if (ok) break;
      const r = await fetch(ROOT + path, {cache: mode});
      ok = r.ok && await keep(cache, path, hash, r);
    }
    if (!ok) throw new Error('не скачался ' + path);
    done += size;
    if (Date.now() - said > 400) { said = Date.now(); tell({t: 'load', first: !old, done, total}); }
  };
  const run = async () => { while (todo.length) await one(todo.shift()); };
  await Promise.all([run(), run(), run(), run()]);
  await cache.put(ACTIVE, new Response(JSON.stringify(list), {headers: {'content-type': 'application/json'}}));
  act = list;
  const live = new Set(Object.keys(list.files).map(p => url(p, list.files[p][0])));
  for (const r of await cache.keys()) if (r.url !== ACTIVE && !live.has(r.url)) await cache.delete(r);
  for (const k of await caches.keys()) if (k === NET || /^abyss-v\d+$/.test(k)) await caches.delete(k);
  await tell({t: 'ready', first: !old, total});
}
