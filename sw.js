// Garde l'app en cache pour qu'elle s'ouvre vite (les réponses de Marmotte demandent Internet).
const CACHE = "marmotte-v6";
const LIB = ["lib/three-0.170/three.module.min.js", "lib/three-0.170/loaders/GLTFLoader.js", "lib/three-0.170/utils/BufferGeometryUtils.js", "marmotte_magique.glb?v=3"];
const FICHIERS = ["./", "index.html", "marmotte.webp", "manifest.json", "apple-touch-icon.png", "icon-512.png", ...LIB];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  const url = new URL(e.request.url);
  if (url.searchParams.has("maj")) return; // vérification de mise à jour : toujours en direct
  // Moteur 3D et marmotte 3D : ne changent jamais (le numéro de version est dans l'adresse) -> pris directement dans le téléphone
  if (url.pathname.includes("/lib/") || url.pathname.endsWith(".glb")) {
    e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then((r) => { const copie = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copie)); return r; })));
    return;
  }
  // Le reste : réseau d'abord (pour les mises à jour), téléphone si pas de réseau
  e.respondWith(fetch(e.request).then((r) => { const copie = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copie)); return r; })
    .catch(() => caches.match(e.request)));
});
