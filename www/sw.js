const CACHE_NAME = 'heroes-world-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/bg_menu.jpg',
  './assets/arena_plains.jpg',
  './assets/arena_village.jpg',
  './assets/arena_desert.jpg',
  './assets/arena_ruins.jpg',
  './assets/arena_volcano.jpg',
  './assets/hero_lucy.png',
  './assets/hero_bousy.png',
  './assets/hero_lolita.png',
  './assets/hero_misa.png',
  './assets/hero_teoman.png',
  './assets/hero_bedromen.png',
  './assets/hero_noyan.png',
  './assets/hero_sezen.png',
  './assets/boss_ogre.png',
  './assets/boss_warlord.png',
  './assets/boss_scorpion.png',
  './assets/boss_colossus.png',
  './assets/boss_dragon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).catch(() => caches.match('./index.html')))
  );
});
