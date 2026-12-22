// Service worker: il sito si apre anche senza rete. Prima si prova la rete (così si vedono sempre le analisi nuove),
// se non c'è rete si usa l'ultima copia salvata. Solo richieste GET dello stesso sito.
const VERSIONE = 'revisioni-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest', './piattaforma-icona/icona-192.png'])).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((nomi) => Promise.all(nomi.filter((n) => n !== VERSIONE).map((n) => caches.delete(n)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', (e) => {
  const richiesta = e.request
  if (richiesta.method !== 'GET' || new URL(richiesta.url).origin !== self.location.origin) return
  e.respondWith(
    fetch(richiesta)
      .then((risposta) => {
        if (risposta.ok) { const copia = risposta.clone(); caches.open(VERSIONE).then((c) => c.put(richiesta, copia)) }
        return risposta
      })
      .catch(() => caches.match(richiesta).then((salvata) => salvata || caches.match('./index.html'))),
  )
})
