// App shell cache: open instantly (even offline), refresh in background for next launch.
// Refresh bypasses the browser HTTP cache (GitHub Pages sends max-age=600) so updates arrive on the next open.
// Illustrations + fonts never change under the same name: separate cache, served cache-first without revalidation
// (to change a picture, give it a new file name and bump A).
const V = 'scct-v3', A = 'scct-a1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const ASSETS = ['./fonts/baloo2-latin.woff2','./fonts/baloo2-vi.woff2','./fonts/nunito-latin.woff2','./fonts/nunito-vi.woff2',
  './img/a-chuyen.webp','./img/a-dau-tu.webp','./img/a-momo.webp','./img/a-ngan-hang.webp','./img/a-so-du.webp','./img/a-tien-mat.webp','./img/a-tiet-kiem.webp','./img/c-an-ngoai.webp','./img/c-an-vat.webp','./img/c-bo-me.webp','./img/c-ca-phe.webp','./img/c-cham-soc.webp','./img/c-di-cho.webp','./img/c-dien-tu.webp','./img/c-do-nha.webp','./img/c-du-lich.webp','./img/c-hieu-hi.webp','./img/c-hoa-don.webp','./img/c-khac.webp','./img/c-linh-tinh.webp','./img/c-qua-tang.webp','./img/c-quan-ao.webp','./img/c-so-thich.webp','./img/c-sua-chua.webp','./img/c-suc-khoe.webp','./img/c-thu-2.webp','./img/c-thu-1.webp','./img/c-thuong.webp','./img/c-tra-no.webp','./img/c-xang-xe.webp','./img/d-calc.webp','./img/d-cat.webp','./img/d-cloud.webp','./img/d-empty.webp','./img/d-heart.webp','./img/d-ribbon.webp','./img/d-sprig.webp','./img/d-succulent.webp','./img/d-wreath.webp','./img/i-add.webp','./img/i-cal.webp','./img/i-del.webp','./img/i-gear.webp','./img/i-search.webp','./img/n-bc.webp','./img/n-gd.webp','./img/n-home.webp','./img/n-ts.webp'];
self.addEventListener('install', e => { e.waitUntil(Promise.all([
  caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))),
  caches.open(A).then(async c => { const have = new Set((await c.keys()).map(r => new URL(r.url).pathname)); const need = ASSETS.filter(u => !have.has(new URL(u, location).pathname)); return c.addAll(need); })
]).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== A).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Apps Script calls go straight to network
  if (/\/(img|fonts)\//.test(u.pathname)) {
    e.respondWith(caches.open(A).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  e.respondWith(caches.open(V).then(async c => {
    const key = u.pathname.endsWith('/') ? './' : e.request;
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => hit);
    if (hit) e.waitUntil(net.catch(() => {}));
    return hit || net;
  }));
});
