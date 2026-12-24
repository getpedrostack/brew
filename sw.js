/* Service worker — app shell offline, amigável a updates. Só ativa em http(s). */
const PREFIXO = 'wbrc-shell-';
const CACHE = PREFIXO + 'v36';
const ASSETS = [
  './brew.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png',
  './icon-32.png',
  './icon-original-192.png',
  './icon-original-512.png'
];
// v34: a letra mora com o app, mas não trava a instalação. Sem ela, o app abre com a letra do aparelho e a guarda depois
const FONTES = ['./inter-latin.woff2', './jetbrains-mono-latin.woff2'];

// v34: a instalação pergunta ao servidor (no-cache). Sem isso, o cache HTTP do navegador podia pôr aqui o brew.html da versão anterior
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([c.addAll(ASSETS.map(u => new Request(u, {cache: 'no-cache'}))), ...FONTES.map(f => c.add(f).catch(() => {}))])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // só os caches do próprio Brew: os outros apps de getpedrostack.github.io dividem o mesmo CacheStorage
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isDoc = req.mode === 'navigate' || req.destination === 'document' || url.pathname.endsWith('.html');

  if (isDoc) {
    // network-first: versão mais nova quando online; cache como fallback offline.
    // v29: só resposta boa (200) entra no cache. Antes, um 404 ou 5xx passageiro (um deploy do
    // GitHub Pages no meio) substituía o brew.html guardado, e o app aberto offline mostrava a
    // página de erro. Com erro do servidor, vale a cópia guardada, se houver.
    const doCache = () => caches.match(req).then(h => h || caches.match('./brew.html'));
    e.respondWith(
      fetch(req).then(resp => {
        if (!resp.ok) return caches.match(req).then(h => h || resp);   // só a cópia do mesmo endereço
        const copy = resp.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)));
        return resp;
      }).catch(doCache)
    );
    return;
  }

  // demais GET: stale-while-revalidate (rápido + atualiza em segundo plano)
  // v29: só resposta boa entra no cache, e o SW espera a gravação terminar (waitUntil no próprio
  // evento, chamado já na hora: chamado depois, o navegador pode recusar).
  const net = fetch(req).then(resp => {
    if (url.origin === location.origin && resp.ok) {
      const copy = resp.clone();
      return caches.open(CACHE).then(c => c.put(req, copy)).then(() => resp, () => resp);
    }
    return resp;
  });
  e.waitUntil(net.then(() => {}, () => {}));
  e.respondWith(caches.match(req).then(hit => hit || net));
});
