const CACHE_NAME = 'heroes-world-3d-v4';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './vendor/three.module.js',
  './vendor/three.core.js',
  './js/game_data.js',
  './js/models_3d.js',
  './js/world_3d.js',
  './js/main_3d.js',
  './assets/hero_lucy.png',
  './assets/hero_bousy.png',
  './assets/hero_lolita.png',
  './assets/hero_misa.png',
  './assets/hero_teoman.png',
  './assets/hero_bedromen.png',
  './assets/hero_noyan.png',
  './assets/hero_sezen.png',
  './assets/arena_plains.jpg',
  './assets/arena_village.jpg',
  './assets/arena_desert.jpg',
  './assets/arena_ruins.jpg',
  './assets/arena_volcano.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(() => caches.match('./index.html'))));
});
